/**
 * Social Media Sharing Utilities
 */

export interface ShareData {
  tokens: number;
  likes: number;
  level: number;
  multiplier: number;
  totalClicks: number;
  theme: 'matrix' | 'luckycat';
}

/**
 * Share score on Twitter/X
 */
export function shareOnTwitter(data: ShareData) {
  const themeText = data.theme === 'matrix' ? 'Matrix Token Clicker' : 'Space Lucky Cat';
  const currencyText = data.theme === 'matrix' ? `${data.tokens.toLocaleString()} tokens` : `${data.likes.toLocaleString()} likes`;
  
  const text = `🎮 I just reached Level ${data.level} in ${themeText}! 🚀\n\n` +
    `💎 ${currencyText}\n` +
    `⚡ ${data.multiplier}x multiplier\n` +
    `🎯 ${data.totalClicks.toLocaleString()} total clicks\n\n` +
    `Can you beat my score? Play now at kitchencattechnologies.net`;
  
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'width=550,height=420');
}

/**
 * Share score on Facebook
 */
export function shareOnFacebook() {
  const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent('https://kitchencattechnologies.net')}`;
  window.open(url, '_blank', 'width=550,height=420');
}

/**
 * Share via Web Share API (mobile-friendly)
 */
export async function shareNative(data: ShareData): Promise<boolean> {
  if (!navigator.share) {
    return false;
  }

  const themeText = data.theme === 'matrix' ? 'Matrix Token Clicker' : 'Space Lucky Cat';
  const currencyText = data.theme === 'matrix' ? `${data.tokens.toLocaleString()} tokens` : `${data.likes.toLocaleString()} likes`;

  try {
    await navigator.share({
      title: `${themeText} - Level ${data.level}!`,
      text: `I just reached Level ${data.level} with ${currencyText} and a ${data.multiplier}x multiplier! Can you beat my score?`,
      url: 'https://kitchencattechnologies.net',
    });
    return true;
  } catch (error) {
    // User cancelled or share failed
    return false;
  }
}

/**
 * Copy share text to clipboard
 */
export async function copyShareText(data: ShareData): Promise<boolean> {
  const themeText = data.theme === 'matrix' ? 'Matrix Token Clicker' : 'Space Lucky Cat';
  const currencyText = data.theme === 'matrix' ? `${data.tokens.toLocaleString()} tokens` : `${data.likes.toLocaleString()} likes`;
  
  const text = `🎮 I just reached Level ${data.level} in ${themeText}! 🚀\n\n` +
    `💎 ${currencyText}\n` +
    `⚡ ${data.multiplier}x multiplier\n` +
    `🎯 ${data.totalClicks.toLocaleString()} total clicks\n\n` +
    `Can you beat my score? Play now at https://kitchencattechnologies.net`;

  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch (err) {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

/**
 * Generate shareable image URL (placeholder for future implementation)
 */
export function generateShareImage(data: ShareData): string {
  // In a full implementation, this would call an API endpoint that generates
  // a custom image with the user's stats using canvas or a server-side image generator
  return '/matrix-cat-neon.jpg'; // Placeholder
}
