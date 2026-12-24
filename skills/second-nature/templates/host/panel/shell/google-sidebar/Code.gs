/** @OnlyCurrentDoc */

// The menu opens the sidebar. Never open it from here directly: Google refuses add-ons that open themselves with the document.
function onOpen() { SpreadsheetApp.getUi().createAddonMenu().addItem('Show sailings', 'showSailings').addToUi(); }
function onInstall() { onOpen(); }

function showSailings() {
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutputFromFile('Sidebar').setTitle('Kestle')); // always 300 px wide
}
