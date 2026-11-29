import React, { useState, useEffect, useRef, useContext, useMemo } from "react";
import { WindowContext } from "@/windows";
import { VscTerminalBash } from "react-icons/vsc";
import { APPS } from "@/core/constants/apps";
import { useSystemPreferences } from "@/core/providers";

const FORTUNES = [
  "The best way to predict the future is to invent it.",
  "When in doubt, use brute force.",
  "Start small, think big.",
  "Simplicity is prerequisite for reliability.",
  "sudo make me a sandwich.",
  "git commit -m 'Polish macOS Tahoe shell'",
  "Good design is as little design as possible.",
];

const randomMatrixString = (length = 24) => {
  const chars = "01アイウエオカキクケコサシスセソタチツテト";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
};

function safeParseUrl(raw) {
  if (!raw) return null;
  try {
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return new URL(normalized);
  } catch {
    return null;
  }
}

export function TerminalContent({ openApp }) {
  const { onClose, onMinimize, onZoom, onTitleMouseDown } = useContext(WindowContext);
  const { userProfile, sharingPrefs, webApps, desktopFolders, finderImportedFiles } =
    useSystemPreferences();

  const username = userProfile?.username || "user";
  const displayName = userProfile?.displayName || "Mac User";
  const hostname = sharingPrefs?.localHostname || "macbook-pro.local";
  const computerName = sharingPrefs?.computerName || "MacBook Pro";

  const [history, setHistory] = useState([
    { type: "output", text: `\x1b[33mLast login:\x1b[0m ${new Date().toDateString()} on ttys001` },
    { type: "output", text: "" },
    { type: "output", text: `\x1b[32mWelcome to macOS Tahoe 26 Terminal (${computerName})\x1b[0m` },
    { type: "output", text: 'Type "help" for available commands.' },
    { type: "output", text: "" },
  ]);

  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cmdIdx, setCmdIdx] = useState(-1);
  const matrixIntervalRef = useRef(null);

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  useEffect(() => {
    return () => {
      if (matrixIntervalRef.current) {
        clearInterval(matrixIntervalRef.current);
        matrixIntervalRef.current = null;
      }
    };
  }, []);

  const gitLogLines = useMemo(
    () => [
      `\x1b[33mcommit 9a4f21c\x1b[0m (HEAD -> main)`,
      `Author: ${displayName} <${username}@${hostname}>`,
      `Date:   ${new Date().toUTCString()}`,
      "",
      `    Complete macOS Tahoe System Settings, Calendar, Music & Finder workflows`,
      "",
      `\x1b[33mcommit 7c1b08e\x1b[0m`,
      `Author: ${displayName} <${username}@${hostname}>`,
      `Date:   Yesterday`,
      "",
      `    Add Setup Assistant preferences and desktop widget workspace`,
      "",
      `\x1b[33mcommit 3d92a04\x1b[0m`,
      `Author: ${displayName} <${username}@${hostname}>`,
      `Date:   2 days ago`,
      "",
      `    Initialize macOS Tahoe 26 window compositor & Liquid Glass styling`,
      "",
    ],
    [displayName, username, hostname]
  );

  const openAppHelper = (appName) => {
    const allApps = [...APPS.filter((a) => !a.isOverlay), ...(webApps || [])];
    const query = appName.toLowerCase();
    const matched = allApps.find(
      (a) => a.id.toLowerCase() === query || a.name.toLowerCase() === query
    );
    if (matched && openApp) {
      openApp(matched.id, matched.name);
      return `Opening ${matched.name}...`;
    }
    return `\x1b[31mError:\x1b[0m Application '${appName}' not found. Available: ${allApps
      .map((a) => a.id)
      .join(", ")}`;
  };

  const runCommand = (raw) => {
    const parts = raw.trim().split(/\s+/);
    const cmd = parts[0];
    const args = parts.slice(1);
    const joinArgs = args.join(" ");

    if (cmd === "help") {
      return {
        clear: false,
        lines: [
          "\x1b[36mAvailable commands:\x1b[0m",
          "  ls            – list home directory contents",
          "  pwd           – print working directory",
          "  whoami        – current local user",
          "  uname [-a]    – system kernel information",
          "  date          – current date & time",
          "  echo <text>   – print text",
          "  cat <file>    – inspect local files (readme.md, .git/config)",
          "  neofetch      – system overview with ASCII art",
          "  clear         – clear the terminal",
          "  open <app>    – launch any installed app (e.g., open safari)",
          "  git log       – local repository commit history",
          "  history       – show command history",
          "  fortune       – show a random quote",
          "  cowsay <msg>  – display a cow saying something",
          "  matrix        – toggle matrix rain effect",
          "  weather       – local weather summary",
          "  tree          – display directory tree",
          "  ping <host>   – test local reachability",
          "  wget <url>    – simulated fetch output",
          "  curl <url>    – simulated HTTP header trace",
          "  top           – display simulated process list",
          "  df / du       – display disk usage",
          "  who           – display logged-in session",
        ],
      };
    }

    if (cmd === "ls") {
      const customDirs = (desktopFolders || []).map((f) => f.name.replace(/\s+/g, "_"));
      const imported = (finderImportedFiles || []).slice(0, 4).map((f) => f.name);
      return {
        clear: false,
        lines: [
          "Applications Desktop    Documents  Downloads",
          "Movies       Music      Pictures   Projects",
          ["readme.md", ".zshrc", ...customDirs, ...imported].join("  "),
        ],
      };
    }

    if (cmd === "pwd") return { clear: false, lines: [`/Users/${username}`] };
    if (cmd === "whoami") return { clear: false, lines: [username] };

    if (cmd === "uname") {
      if (args[0] === "-a") {
        return {
          clear: false,
          lines: [
            `Darwin ${hostname} 26.0.0 Darwin Kernel Version 26.0.0: ARM64_T6031 arm64`,
          ],
        };
      }
      return { clear: false, lines: ["Darwin"] };
    }

    if (cmd === "date") return { clear: false, lines: [new Date().toString()] };
    if (cmd === "echo") return { clear: false, lines: [joinArgs || ""] };

    if (cmd === "cat" && joinArgs.toLowerCase() === "readme.md") {
      return {
        clear: false,
        lines: [
          `# ${computerName} — macOS Tahoe 26`,
          "",
          "Interactive browser desktop featuring:",
          "- Window Manager, Spotlight Search & Control Center",
          "- Finder with IndexedDB local files & Quick Look",
          "- System Settings, Calendar, Notes, Safari, Music & Terminal",
        ],
      };
    }

    if (cmd === "cat" && joinArgs === ".git/config") {
      return {
        clear: false,
        lines: [
          "[core]",
          "  repositoryformatversion = 0",
          "  filemode = true",
          "  bare = false",
          "[branch \"main\"]",
          "  remote = local",
        ],
      };
    }

    if (cmd === "cat") {
      return {
        clear: false,
        lines: [`\x1b[31mcat: ${joinArgs}: No such file or directory\x1b[0m`],
      };
    }

    if (cmd === "git" && args[0] === "log") {
      return { clear: false, lines: gitLogLines };
    }

    if (cmd === "neofetch") {
      const resolution = `${window.innerWidth}x${window.innerHeight}`;
      const uptime = Math.floor(performance.now() / 1000);
      const memory =
        (performance?.memory?.usedJSHeapSize
          ? Math.round(performance.memory.usedJSHeapSize / 1048576)
          : 128) + " MB";

      return {
        clear: false,
        lines: [
          "",
          ` \x1b[38;5;39m                                     ,\x1b[0m                          \x1b[32m${username}\x1b[0m@\x1b[36m${hostname}\x1b[0m`,
          " \x1b[38;5;39m                                    ;o\\\\\x1b[0m                         ─────────────────────────────",
          " \x1b[38;5;45m                                    ;Ob`.\x1b[0m                       OS:          \x1b[37mmacOS Tahoe 26.0\x1b[0m",
          " \x1b[38;5;45m                                   ;OOOOb`.\x1b[0m                     Kernel:      \x1b[37mDarwin 26.0.0\x1b[0m",
          ` \x1b[38;5;51m                                  ;OOOOOY\" )\x1b[0m                    Host:        \x1b[37m${computerName}\x1b[0m`,
          " \x1b[38;5;51m                                 ;OOOO' ,%%)\x1b[0m                    Shell:       \x1b[37mzsh 5.9\x1b[0m",
          " \x1b[38;5;87m                             \\\\  /OOO ,%%%%,%\\\\\x1b[0m                 Runtime:     \x1b[37mReact 19 / V8\x1b[0m",
          " \x1b[38;5;87m                              |:  ,%%%%%%;%%/\x1b[0m                  Resolution:  \x1b[37m" + resolution + "\x1b[0m",
          " \x1b[38;5;123m                              ||,%%%%%%%%%%/\x1b[0m                   Theme:       \x1b[35mLiquid Glass\x1b[0m",
          " \x1b[38;5;123m                              ;|%%%%%%%%%'/`-\"\"`.\x1b[0m             Terminal:    \x1b[37mTahoe Terminal\x1b[0m",
          " \x1b[38;5;159m                             /: %%%%%%%%'/ c$$$$.`.\x1b[0m            Memory:      \x1b[37m" + memory + "\x1b[0m",
          " \x1b[38;5;159m                `.______     \\\\ \\\\%%%%%%%'/.$$YF\"Y$: )\x1b[0m          Uptime:      \x1b[37m" + uptime + "s\x1b[0m",
          " \x1b[38;5;195m              _________ \"`..\\\\`o \\\\`%%' ,',$F,.   $F )\x1b[0m         Apps:        \x1b[37m" + (APPS.length + (webApps?.length || 0)) + " installed\x1b[0m",
          " \x1b[38;5;195m     ___,--\"\"'dOOO;,:%%`-._ o_,O_   ,'\"',d88)  '  )\x1b[0m",
          " \x1b[38;5;45m  -\"'. YOOOOOOO';%%%%%%%%%;`-O   )_     ,X888F   _/\x1b[0m",
          " \x1b[38;5;45m      \\\\ YOOOO',%%%%%%%%%%Y    \\\\__;`),-.  `\"\"F  ,'\x1b[0m",
          " \x1b[38;5;51m       \\\\ `\" ,%%%%%%%%%%,' _,-   \\\\-' \\\\_ `------'\x1b[0m",
          " \x1b[38;5;51m        \\\\_ %%%%',%%%%%_,-' ,;    ( _,-\\\\\x1b[0m",
          " \x1b[38;5;87m          `-.__`%%',-' .c$$'     |\\\\-_,-\\\\\x1b[0m",
          " \x1b[38;5;87m               `\"\"; ,$$$',md8oY  : `\\\\_,')\x1b[0m",
          " \x1b[38;5;123m                 ( ,$$$F `88888  ;   `--'\x1b[0m",
          " \x1b[38;5;123m                  \\\\`$$(    `\"\"' /\x1b[0m",
          " \x1b[38;5;159m                   \\\\`\"$$c'   _,'\x1b[0m",
          " \x1b[38;5;159m                    `.____,-'\x1b[0m",
          "",
          " \x1b[40m   \x1b[0m\x1b[41m   \x1b[0m\x1b[42m   \x1b[0m\x1b[43m   \x1b[0m\x1b[44m   \x1b[0m\x1b[45m   \x1b[0m\x1b[46m   \x1b[0m\x1b[47m   \x1b[0m",
          "",
        ],
      };
    }

    if (cmd === "open") {
      if (!args[0]) {
        return { clear: false, lines: ["\x1b[31mError:\x1b[0m Usage: open <app_name>"] };
      }
      return { clear: false, lines: [openAppHelper(joinArgs)] };
    }

    if (cmd === "history") {
      if (cmdHistory.length === 0) return { clear: false, lines: ["No command history."] };
      return {
        clear: false,
        lines: cmdHistory.map((c, i) => `  ${cmdHistory.length - i}  ${c}`),
      };
    }

    if (cmd === "fortune") {
      return {
        clear: false,
        lines: [`\x1b[35m${FORTUNES[Math.floor(Math.random() * FORTUNES.length)]}\x1b[0m`],
      };
    }

    if (cmd === "cowsay") {
      const text = joinArgs || "Moo!";
      const maxLength = 40;
      const formatted = text.length > maxLength ? text.slice(0, maxLength) + "..." : text;
      return {
        clear: false,
        lines: [
          ` ${"_".repeat(formatted.length + 2)}`,
          `< ${formatted} >`,
          ` ${"-".repeat(formatted.length + 2)}`,
          "        \\   ^__^",
          "         \\  (oo)\\_______",
          "            (__)\\       )\\/\\",
          "                ||----w |",
          "                ||     ||",
        ],
      };
    }

    if (cmd === "matrix") {
      if (matrixIntervalRef.current) {
        clearInterval(matrixIntervalRef.current);
        matrixIntervalRef.current = null;
        return { clear: false, lines: ["\x1b[31mMatrix effect stopped.\x1b[0m"] };
      }
      matrixIntervalRef.current = setInterval(() => {
        setHistory((prev) => [
          ...prev.slice(-150),
          { type: "output", text: `\x1b[32m${randomMatrixString()}\x1b[0m` },
        ]);
      }, 150);
      return {
        clear: false,
        lines: ["\x1b[32mMatrix rain started. (Type 'matrix' again to stop)\x1b[0m"],
      };
    }

    if (cmd === "weather") {
      return {
        clear: false,
        lines: [
          `\x1b[36mWeather for Cupertino, CA:\x1b[0m`,
          `  Sunny • 22°C`,
          `  Wind: 12 km/h NW`,
          `  Humidity: 48%`,
        ],
      };
    }

    if (cmd === "hi") {
      return {
        clear: false,
        lines: [`\x1b[33mHello ${displayName}! Welcome to ${hostname}.\x1b[0m`],
      };
    }

    if (cmd === "tree") {
      return {
        clear: false,
        lines: [
          `/Users/${username}`,
          "├── Applications",
          "├── Desktop",
          "├── Documents",
          "│   ├── Projects",
          "│   └── Resume.pdf",
          "├── Downloads",
          "├── Music",
          "├── Pictures",
          "└── Projects",
        ],
      };
    }

    if (cmd === "ping") {
      const host = args[0] || "localhost";
      return {
        clear: false,
        lines: [
          `PING ${host} (127.0.0.1): 56 data bytes`,
          `64 bytes from 127.0.0.1: icmp_seq=0 ttl=64 time=0.123 ms`,
          `64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.045 ms`,
          `64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.089 ms`,
          `--- ${host} ping statistics ---`,
          `3 packets transmitted, 3 packets received, 0% packet loss`,
        ],
      };
    }

    if (cmd === "wget") {
      const parsed = safeParseUrl(args[0] || "https://example.com");
      if (!parsed) {
        return { clear: false, lines: [`\x1b[31mwget: invalid URL '${args[0]}'\x1b[0m`] };
      }
      return {
        clear: false,
        lines: [
          `--${new Date().toISOString().slice(0, 19).replace("T", " ")}--  ${parsed.href}`,
          `Resolving ${parsed.hostname}... 93.184.216.34`,
          `Connecting to ${parsed.hostname}:443... connected.`,
          `HTTP request sent, awaiting response... 200 OK`,
          `Length: 12345 (12K) [text/html]`,
          `Saving to: 'index.html' [simulated]`,
        ],
      };
    }

    if (cmd === "curl") {
      const parsed = safeParseUrl(args[0] || "https://example.com");
      if (!parsed) {
        return { clear: false, lines: [`\x1b[31mcurl: (6) Could not resolve host: ${args[0]}\x1b[0m`] };
      }
      return {
        clear: false,
        lines: [
          `* Connected to ${parsed.hostname} port 443 (simulated)`,
          `> GET ${parsed.pathname || "/"} HTTP/1.1`,
          `> Host: ${parsed.hostname}`,
          `> User-Agent: curl/8.7.1`,
          `< HTTP/1.1 200 OK`,
          `< Content-Type: text/html; charset=utf-8`,
        ],
      };
    }

    if (cmd === "top") {
      return {
        clear: false,
        lines: [
          `Processes: 42 total, 2 running, 40 sleeping, 0 zombie`,
          `CPU: 12% user, 8% sys, 80% idle`,
          `Memory: 16 GB total, 8.2 GB used, 7.8 GB free`,
          ``,
          `PID  COMMAND      %CPU  TIME     MEM  USER`,
          `101  WindowServer  1.4  0:18.04  96M  ${username}`,
          `204  zsh           0.1  0:00.12  12M  ${username}`,
          `309  Finder        0.4  0:03.21  64M  ${username}`,
        ],
      };
    }

    if (cmd === "df") {
      return {
        clear: false,
        lines: [
          `Filesystem     1K-blocks    Used Available Use% Mounted on`,
          `/dev/disk3s1   500107862 158000000 342107862  32% /`,
          `/dev/disk3s5   500107862  10485760 342107862   4% /System/Volumes/Data`,
        ],
      };
    }

    if (cmd === "du") {
      return {
        clear: false,
        lines: [
          `24K    ./Projects/Tahoe`,
          `16K    ./Documents/Projects`,
          `8K     ./Downloads`,
          `4K     ./Music`,
        ],
      };
    }

    if (cmd === "who") {
      return {
        clear: false,
        lines: [
          `${username}   console      ${new Date().toDateString()}`,
          `${username}   ttys001      ${new Date().toLocaleTimeString()}`,
        ],
      };
    }

    if (cmd === "clear") {
      if (matrixIntervalRef.current) {
        clearInterval(matrixIntervalRef.current);
        matrixIntervalRef.current = null;
      }
      return { clear: true, lines: [] };
    }

    return {
      clear: false,
      lines: [`\x1b[31mzsh: command not found: ${cmd}\x1b[0m. Type 'help' for available commands.`],
    };
  };

  const handleSubmit = () => {
    const cmd = input.trim();
    if (!cmd) return;

    const result = runCommand(cmd);

    if (result.clear) {
      setHistory([{ type: "output", text: "" }]);
    } else {
      setHistory((prev) => [
        ...prev,
        { type: "prompt", text: cmd },
        ...result.lines.map((t) => ({ type: "output", text: t })),
      ]);
    }

    setCmdHistory((prev) => [cmd, ...prev]);
    setCmdIdx(-1);
    setInput("");
  };

  const renderLine = (text) => {
    const ansiColorMap = {
      "31": "#ff5f56",
      "32": "#27c93f",
      "33": "#ffbd2e",
      "34": "#0a84ff",
      "35": "#bf5af2",
      "36": "#5ac8fa",
      "37": "#f2f2f7",
      "0": undefined,
    };

    const ansiEscape = "\x1b";
    const segments = [];
    let currentColor = undefined;
    let buffer = "";

    for (let i = 0; i < text.length; i++) {
      if (text[i] === ansiEscape && text[i + 1] === "[") {
        const endIdx = text.indexOf("m", i + 2);
        if (endIdx === -1) {
          buffer += text[i];
          continue;
        }
        if (buffer.length > 0) {
          segments.push({ text: buffer, color: currentColor });
          buffer = "";
        }
        const code = text.slice(i + 2, endIdx);
        currentColor = ansiColorMap[code] !== undefined ? ansiColorMap[code] : currentColor;
        i = endIdx;
        continue;
      }
      buffer += text[i];
    }

    if (buffer.length > 0) {
      segments.push({ text: buffer, color: currentColor });
    }

    return (
      <span style={{ whiteSpace: "pre" }}>
        {segments.map((seg, idx) => (
          <span key={idx} style={seg.color ? { color: seg.color } : {}}>
            {seg.text}
          </span>
        ))}
      </span>
    );
  };

  return (
    <div className="terminal-container">
      <div
        className="terminal-window-header"
        onMouseDown={(e) => !e.target.closest(".terminal-btn") && onTitleMouseDown(e)}
        onTouchStart={(e) => !e.target.closest(".terminal-btn") && onTitleMouseDown(e)}
      >
        <div className="terminal-traffic-lights">
          <button className="terminal-btn terminal-btn--close" onClick={onClose} aria-label="Close" />
          <button
            className="terminal-btn terminal-btn--minimize"
            onClick={onMinimize}
            aria-label="Minimize"
          />
          <button className="terminal-btn terminal-btn--zoom" onClick={onZoom} aria-label="Zoom" />
        </div>
        <div className="terminal-window-title">
          <VscTerminalBash className="terminal-header-icon" />
          <span>{username} — -zsh — 80×24</span>
        </div>
      </div>

      <div
        className="terminal-window-body"
        onClick={() => {
          if (
            typeof window !== "undefined" &&
            window.matchMedia?.("(pointer: fine)").matches &&
            !window.getSelection()?.toString()
          ) {
            inputRef.current?.focus();
          }
        }}
      >
        <div className="terminal-history-area">
          {history.map((entry, i) => (
            <div key={i} className="terminal-output-line">
              {entry.type === "prompt" ? (
                <span>
                  <span className="prompt-user">{username}</span>
                  <span className="prompt-divider">@</span>
                  <span className="prompt-host">{hostname}</span>
                  <span className="prompt-sign">:~$ </span>
                  <span className="prompt-text">{entry.text}</span>
                </span>
              ) : (
                renderLine(entry.text)
              )}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div
          className="terminal-input-wrapper"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.focus();
          }}
        >
          <span className="prompt-user">{username}</span>
          <span className="prompt-divider">@</span>
          <span className="prompt-host">{hostname}</span>
          <span className="prompt-sign">:~$ </span>
          <input
            ref={inputRef}
            value={input}
            maxLength={2000}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
              if (e.key === "ArrowUp") {
                const ni = Math.min(cmdIdx + 1, cmdHistory.length - 1);
                setCmdIdx(ni);
                setInput(cmdHistory[ni] || "");
              }
              if (e.key === "ArrowDown") {
                const ni = Math.max(cmdIdx - 1, -1);
                setCmdIdx(ni);
                setInput(ni === -1 ? "" : cmdHistory[ni]);
              }
            }}
            className="terminal-interactive-input"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        </div>
      </div>
    </div>
  );
}