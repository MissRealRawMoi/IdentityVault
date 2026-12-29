// Example inside a Recovery / Biometric screen
import { generateMockIrisTemplate } from '../utils/irisMock'; // optional helper

async function enrollIris(userId) {
  // In real life: capture NIR image → encode to IrisCode → send base64
  const mockTemplate = generateMockIrisTemplate(); // or real encoder output

  const response = await fetch('https://your-api/iris/enroll', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId,
      irisTemplate: mockTemplate
    })
  });

  return response.json();
}

async function verifyIris(userId, template) {
  const response = await fetch('https://your-api/iris/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, irisTemplate: template })
  });

  return response.json();
}
