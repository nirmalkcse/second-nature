# Security policy

## Supported versions

| Version | Security fixes |
| --- | --- |
| 3.x (including pre-releases) | Yes |
| 2.x | Until 3.0.0 is published, then for six months |
| Before 2.0.0 | No |

## Reporting a vulnerability

Report it privately, not in a public issue: open the repository on GitHub, go to **Security**, then **Report a vulnerability** (GitHub's private vulnerability reporting). If that button is not there, open an issue that says only "security report, please enable private reporting" and wait for a reply before sharing details.

Please include what is affected (command, function or file), the version (`sn --version`), your operating system and Node version, the steps to reproduce, and what an attacker gains. You should get an acknowledgement within seven days and a plan within thirty (estimate: this is a small project run by one owner).

## What the package does and does not do

These are the guarantees a report would most likely test.

- **No install scripts.** `package.json` has no `preinstall`, `install`, `postinstall` or `prepare` script; installing runs nothing.
- **No network access at run time.** No command or function makes a network request. There is no telemetry. `sn render` starts a browser already installed on the machine, headless, with a fresh temporary profile that is deleted afterwards, and loads only the local file you name.
- **Writes only where you point, and only when asked.** Every command that writes a file is a dry run unless `--yes` is given, writes only to the path or folder you name (`--out`, `--dir`), and refuses to replace an existing file without `--force`. The API's `fillTemplate`, `theme`, `initPlan` and `renderPlan` return text or plans and write nothing; `render` writes only its `out` file.
- **No host settings changed.** `sn install` copies skill and agent files and prints the commands to register the MCP server; it never edits a host's configuration.
- **The MCP server is confined.** It speaks JSON-RPC over stdio only. Library paths a client passes are confined to the skill folder, and audit and mark paths to the folder the server was started in (absolute paths, `..` and NUL bytes are refused). Scripts run in a child process with a timeout.
- **Template values are data.** `sn new` writes values into a template's editable block as JavaScript string literals (quotes and backslashes escaped) or CSS values (`;`, `{`, `}`, `<` and `>` refused).

Out of scope: what a browser does with an HTML file you chose to render, and the content of the reference library.
