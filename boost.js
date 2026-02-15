// ==UserScript==
// @name         Gemini Auto-Submit (Robust)
// @namespace    http://tampermonkey.net/
// @version      2.0
// @description  Auto-fills and submits queries to gemini.google.com using ?q= parameter
// @author       You
// @match        https://gemini.google.com/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function() {
    'use strict';

    // 1. Extract the query from the URL
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q') || params.get('text') || params.get('prompt');

    // If no query, stop immediately
    if (!query) return;

    // 2. The "Retry Loop" - checks for the text box every 500ms
    const checkInterval = setInterval(() => {
        // Find the main chat input box (looks for contenteditable div with specific attributes)
        const inputBox = document.querySelector('div[contenteditable="true"][role="textbox"]') ||
                         document.querySelector('div[contenteditable="true"]');

        if (inputBox) {
            // STOP looking once we found it
            clearInterval(checkInterval);

            // A. Focus the box so Gemini knows we are typing
            inputBox.focus();

            // B. Simulate a "Paste" action (This is the secret sauce that makes it work)
            // Simply setting .innerText often fails in Gemini, but execCommand works.
            document.execCommand('insertText', false, query);

            // C. Wait 1 second for the "Send" button to become active, then click it
            setTimeout(() => {
                const sendButton = document.querySelector('button[aria-label="Send message"]') ||
                                   document.querySelector('button[aria-label="Send"]') ||
                                   document.querySelector('button[class*="send-button"]');

                if (sendButton) {
                    sendButton.click();
                }

                // D. Optional: Remove the query from URL so it doesn't re-submit on refresh
                const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
                window.history.replaceState({path: newUrl}, "", newUrl);

            }, 800); // 800ms delay to be safe
        }
    }, 500); // Check every half second

    // Stop checking after 30 seconds if nothing is found (prevents infinite loop)
    setTimeout(() => clearInterval(checkInterval), 30000);

})();