export async function sendMockWhatsApp(phoneNumber: string, message: string) {
  console.log(`[MOCK WA] Sending to ${phoneNumber}: ${message}`);
  
  // In a real scenario, you would call a WA API here.
  // Demonstrating the logic for system assessment.
  
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ success: true, timestamp: new Date().toISOString() });
    }, 1000);
  });
}
