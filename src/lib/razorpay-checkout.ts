const SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';

export interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  /** Called in the browser after paying. The plan itself starts only when Razorpay tells our server. */
  handler: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

let scriptLoading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  scriptLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      scriptLoading = null; // so the next try loads it again
      reject(new Error('The payment window could not be loaded. Check your internet connection.'));
    };
    document.body.appendChild(script);
  });
  return scriptLoading;
}

/** Opens Razorpay's payment window. Its script is loaded the first time somebody pays. */
export async function openRazorpayCheckout(options: RazorpayOptions): Promise<void> {
  if (!window.Razorpay) await loadScript();
  if (!window.Razorpay) throw new Error('The payment window could not be opened. Try again.');
  new window.Razorpay(options).open();
}
