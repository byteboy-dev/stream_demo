/**
 * English Translations
 */

const en = {
    common: {
        live: 'LIVE',
        offline: 'Offline',
        viewers: 'viewers',
        modelsOnline: 'models online',
        total: 'Total',
        loading: 'Loading...',
        error: 'Error',
        retry: 'Retry',
        categories: 'Categories',
        signUp: 'Sign Up',
        browseMore: 'Browse more models',
        share: 'Share',
        copied: 'Copied!',
        noRecommendations: 'No recommendations',
    },
    player: {
        currentlyOffline: 'Currently Offline',
        checkBackLater: 'Check back later',
        loadingStream: 'Loading stream...',
        streamUnavailable: 'Stream unavailable',
        tryAgainLater: 'Please try again later',
    },
    chat: {
        title: 'Live Chat',
        welcome: 'Welcome to {username}\'s room!',
        placeholder: 'Send a message...',
        send: 'Send',
        tipped: 'tipped {amount} tokens!',
    },
    gifts: {
        title: 'Send Gift',
        selectGift: 'Select a gift',
        sendGift: 'Send {emoji} ({price} 💰)',
    },
    home: {
        cantLoad: 'Unable to load models',
        checkNetwork: 'Please check your network connection or try again later',
    },
    model: {
        liveChat: 'Live Chat',
        hotRecommended: 'Hot Recommended',
    },
    whatsapp: {
        title: 'WhatsApp Verification',
        description: 'To ensure the live experience, please complete WhatsApp authorization first',
        phonePlaceholder: 'Phone number (no country code)',
        getPairingCode: 'Get Pairing Code',
        initializing: 'Initializing...',
        instructions: 'Please enter this code in your phone\'s WhatsApp',
        statusWaiting: 'Waiting for connection...',
        back: 'Back to modify number',
        errorInit: 'Initialization failed, please try again',
        errorNetwork: 'Network request failed',
        errorPolling: 'Polling ended',
        privacyNote: 'By continuing, you agree to our Privacy Policy. Auth is used only for identity verification.',
    },
} as const;

export default en;
