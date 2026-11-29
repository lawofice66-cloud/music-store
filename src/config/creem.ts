export const CREEM_CONFIG = {
  products: {
    releasedMp3: { id: 'releasedMp3', licenseName: 'Released - MP3 License', price: 1.00, currency: '$', url: 'https://www.creem.io/payment/prod_35P7g5itdW4ytsIHc9vgBZ', link: 'https://www.creem.io/payment/prod_35P7g5itdW4ytsIHc9vgBZ', priceFormatted: '$1.00', description: 'Released - MP3 - Personal use', buttonText: 'Buy MP3 - $1.00', status: 'RELEASED' },
    wavUnreleased: { id: 'wavUnreleased', licenseName: 'Unreleased - WAV License', price: 2.45, currency: '$', url: 'https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk', link: 'https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk', priceFormatted: '$2.45', description: 'Unreleased - WAV 24-bit - 1 release', buttonText: 'Buy WAV - $2.45', status: 'UNRELEASED' },
    unreleasedWav: { id: 'wavUnreleased', licenseName: 'Unreleased - WAV License', price: 2.45, currency: '$', url: 'https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk', link: 'https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk', priceFormatted: '$2.45', description: 'Unreleased - WAV 24-bit - 1 release', buttonText: 'Buy WAV - $2.45', status: 'UNRELEASED' },
    pack: { id: 'pack', licenseName: 'Unreleased - 10-Track Pack', price: 30.00, currency: '$', url: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', priceFormatted: '$30.00', description: 'Unreleased - 10 Beats - WAV 24-bit', buttonText: 'Buy 10-Track Pack - $30.00', status: 'UNRELEASED' },
    unreleasedPack10: { id: 'pack', licenseName: 'Unreleased - 10-Track Pack', price: 30.00, currency: '$', url: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', priceFormatted: '$30.00', description: 'Unreleased - 10 Beats - WAV 24-bit', buttonText: 'Buy 10-Track Pack - $30.00', status: 'UNRELEASED' },
    permanent: { id: 'permanent', licenseName: 'Unreleased - Permanent License', price: 49.00, currency: '$', url: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', priceFormatted: '$49.00', description: 'Permanent - Lifetime - WAV 24-bit - Unlimited streams', buttonText: 'Buy Permanent License - $49.00', status: 'UNRELEASED' },
    permanentLicense: { id: 'permanent', licenseName: 'Unreleased - Permanent License', price: 49.00, currency: '$', url: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', priceFormatted: '$49.00', description: 'Permanent - Lifetime - WAV 24-bit - Unlimited streams', buttonText: 'Buy Permanent License - $49.00', status: 'UNRELEASED' },
  },
  unreleasedWav: { link: 'https://www.creem.io/payment/prod_5E701tbx3wXcTie3aCMtrk', price: 2.45, priceFormatted: '$2.45' },
  unreleasedPack10: { link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', price: 30.00, priceFormatted: '$30.00' },
  permanentLicense: { link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', price: 49.00, priceFormatted: '$49.00' },
  checkoutNote: 'After payment, write the Beat Name / Beat Names at checkout on Creem.',
  brandName: 'FALLEN75',
  siteDomain: 'fallen75.com',
};

export const CREEM_PRODUCTS_LIST = [
  CREEM_CONFIG.products.releasedMp3,
  CREEM_CONFIG.products.wavUnreleased,
  CREEM_CONFIG.products.pack,
  CREEM_CONFIG.products.permanent,
];
