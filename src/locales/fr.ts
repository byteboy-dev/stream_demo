/**
 * French Translations (Français)
 */

const fr = {
    common: {
        live: 'EN DIRECT',
        offline: 'Hors ligne',
        viewers: 'spectateurs',
        modelsOnline: 'modèles en ligne',
        total: 'Total',
        loading: 'Chargement...',
        error: 'Erreur',
        retry: 'Réessayer',
        categories: 'Catégories',
        signUp: 'S\'inscrire',
        browseMore: 'Parcourir plus de modèles',
        share: 'Partager',
        copied: 'Copié !',
        noRecommendations: 'Aucune recommandation',
    },
    player: {
        currentlyOffline: 'Actuellement hors ligne',
        checkBackLater: 'Revenez plus tard',
        loadingStream: 'Chargement du flux...',
        streamUnavailable: 'Flux non disponible',
        tryAgainLater: 'Veuillez réessayer plus tard',
    },
    chat: {
        title: 'Chat en direct',
        welcome: 'Bienvenue dans la salle de {username} !',
        placeholder: 'Envoyer un message...',
        send: 'Envoyer',
        tipped: 'a donné {amount} jetons !',
    },
    gifts: {
        title: 'Envoyer un cadeau',
        selectGift: 'Choisir un cadeau',
        sendGift: 'Envoyer {emoji} ({price} 💰)',
    },
    home: {
        cantLoad: 'Impossible de charger les modèles',
        checkNetwork: 'Veuillez vérifier votre connexion réseau ou réessayer plus tard',
    },
    model: {
        liveChat: 'Chat en Direct',
        hotRecommended: 'Chaud Recommandé',
    },
    whatsapp: {
        title: 'Vérification WhatsApp',
        description: 'Pour garantir l\'expérience en direct, veuillez d\'abord effectuer l\'autorisation WhatsApp',
        phonePlaceholder: 'Numéro de téléphone (sans code pays)',
        getPairingCode: 'Obtenir le code de couplage',
        initializing: 'Initialisation...',
        instructions: 'Veuillez saisir ce code dans le WhatsApp de votre téléphone',
        statusWaiting: 'En attente de connexion...',
        back: 'Retour pour modifier le numéro',
        errorInit: 'Échec de l\'initialisation, veuillez réessayer',
        errorNetwork: 'Échec de la requête réseau',
        errorPolling: 'Sondage terminé',
        privacyNote: 'En continuant, vous acceptez notre politique de confidentialité. L\'autorisation est uniquement utilisée pour la vérification d\'identité.',
    },
} as const;

export default fr;
