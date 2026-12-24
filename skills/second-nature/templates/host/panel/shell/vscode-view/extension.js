// Shows media/panel.html in the sidebar. Only files from media/ load, and only the script with this page's nonce runs.
const vscode = require('vscode');
const { readFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');

class Sailings {
  constructor(root) { this.media = vscode.Uri.joinPath(root, 'media'); }

  resolveWebviewView(view) {
    const { webview } = view, nonce = randomBytes(16).toString('base64');
    webview.options = { enableScripts: true, localResourceRoots: [this.media] };
    const policy = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src ${webview.cspSource}; style-src ${webview.cspSource}; script-src 'nonce-${nonce}'">`;
    webview.html = readFileSync(vscode.Uri.joinPath(this.media, 'panel.html').fsPath, 'utf8')
      .replace('<meta charset="utf-8">', (m) => `${m}\n${policy}`)
      .replace(/(href|src)="([\w-]+\.(?:css|js))"/g, (_, name, file) => `${name}="${webview.asWebviewUri(vscode.Uri.joinPath(this.media, file))}"`)
      .replace(/<script /g, `<script nonce="${nonce}" `);
  }
}

exports.activate = (context) => {
  context.subscriptions.push(vscode.window.registerWebviewViewProvider('{{slug}}.sailings', new Sailings(context.extensionUri)));
};
