// themeColors gives the window Figma's own colours. Without it the panel stays white in a dark Figma.
figma.showUI(__html__, { width: 320, height: 480, themeColors: true, title: 'Kestle' });

// The window cannot touch the document; it sends a message and this answers.
figma.ui.onmessage = (message) => { if (message.type === 'close') figma.closePlugin(); };
