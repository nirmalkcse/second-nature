/* Put the theme in the address yourself here: the {app.theme} mark is only filled in inside the manifest. */
// Runs in your tab, not in the dialog. Teams grants 248 to 428 px in a side panel, more in a tab, and shows this title above the page.
microsoftTeams.dialog.url.open({ title: 'Kestle', url: 'https://example.org/panel.html?theme=default', size: { width: 428, height: 480 } }, (answer) => { /* what submit() sent */ });
