/**
 * German Translations (Deutsch)
 */

const de = {
    common: {
        live: 'LIVE',
        offline: 'Offline',
        viewers: 'Zuschauer',
        modelsOnline: 'Models online',
        total: 'Gesamt',
        loading: 'Laden...',
        error: 'Fehler',
        retry: 'Erneut versuchen',
        categories: 'Kategorien',
        signUp: 'Registrieren',
        browseMore: 'Mehr Models durchsuchen',
        share: 'Teilen',
        copied: 'Kopiert!',
        noRecommendations: 'Keine Empfehlungen',
    },
    player: {
        currentlyOffline: 'Derzeit Offline',
        checkBackLater: 'Schauen Sie später vorbei',
        loadingStream: 'Stream wird geladen...',
        streamUnavailable: 'Stream nicht verfügbar',
        tryAgainLater: 'Bitte versuchen Sie es später erneut',
    },
    chat: {
        title: 'Live-Chat',
        welcome: 'Willkommen im Raum von {username}!',
        placeholder: 'Nachricht senden...',
        send: 'Senden',
        tipped: 'hat {amount} Token gesendet!',
    },
    gifts: {
        title: 'Geschenk senden',
        selectGift: 'Wählen Sie ein Geschenk',
        sendGift: '{emoji} senden ({price} 💰)',
    },
    home: {
        cantLoad: 'Models konnten nicht geladen werden',
        checkNetwork: 'Bitte überprüfen Sie Ihre Internetverbindung oder versuchen Sie es später erneut',
    },
    model: {
        liveChat: 'Live-Chat',
        hotRecommended: 'Heiß Empfohlen',
    },
    whatsapp: {
        title: 'WhatsApp Verifizierung',
        description: 'Um das Live-Erlebnis zu gewährleisten, schließen Sie bitte zuerst die WhatsApp-Autorisierung ab',
        phonePlaceholder: 'Telefonnummer (ohne Ländervorwahl)',
        getPairingCode: 'Pairing-Code abrufen',
        initializing: 'Initialisierung...',
        instructions: 'Bitte geben Sie diesen Code in Ihrem WhatsApp am Telefon ein',
        statusWaiting: 'Warten auf Verbindung...',
        back: 'Zurück zur Nummernänderung',
        errorInit: 'Initialisierung fehlgeschlagen, bitte versuchen Sie es erneut',
        errorNetwork: 'Netzwerkfehler',
        errorPolling: 'Abfrage beendet',
        privacyNote: 'Durch Fortfahren stimmen Sie unserer Datenschutzrichtlinie zu. Die Autorisierung dient nur der Identitätsprüfung.',
    },
} as const;

export default de;
