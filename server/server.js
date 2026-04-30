import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';
import puppeteer from 'puppeteer';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// --- Groq AI Setup ---
const GROQ_API_KEY = process.env.GROQ_API_KEY;
if (!GROQ_API_KEY) {
  console.error('❌ Missing GROQ_API_KEY in server/.env');
}

/**
 * Helper: call Groq with retry on rate-limit
 */
const callGroqWithRetry = async (promptText, maxRetries = 3) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      console.log(`🤖 Calling Groq API (attempt ${attempt}/${maxRetries})...`);

      const systemPrompt = `You are a travel itinerary generator. You MUST respond with valid JSON only, no markdown, no code fences, no extra text. The JSON must match this exact structure:
{
  "tripTitle": "string - A creative title for the trip",
  "destination": "string - The destination",
  "duration": number,
  "dailyPlans": [
    {
      "day": number,
      "title": "string - Day theme title",
      "summary": "string - Brief summary",
      "estimatedDailyCost": number,
      "activities": [
        {
          "name": "string - Activity name",
          "description": "string - Detailed description",
          "type": "Attraction" | "Activity" | "Food" | "Accommodation",
          "estimatedCost": number,
          "location": {
            "lat": number,
            "lng": number,
            "address": "string"
          }
        }
      ]
    }
  ]
}`;

      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: promptText },
          ],
          temperature: 0.7,
          max_tokens: 8000,
          response_format: { type: 'json_object' },
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`Groq API error ${response.status}: ${errBody}`);
      }

      const data = await response.json();
      const text = data.choices[0].message.content.trim();
      return text;
    } catch (err) {
      const errMsg = err.message || String(err);
      console.warn(`⚠️ Groq attempt ${attempt} failed: ${errMsg}`);
      if (attempt < maxRetries && (errMsg.includes('429') || errMsg.includes('503') || errMsg.includes('rate'))) {
        const waitSec = attempt * 15;
        console.log(`⏳ Rate limited — waiting ${waitSec}s before retry...`);
        await new Promise(r => setTimeout(r, waitSec * 1000));
      } else {
        throw err;
      }
    }
  }
};

/**
 * POST /api/generate-trip
 * Groq-powered trip generation.
 */
app.post('/api/generate-trip', async (req, res) => {
  const { formData } = req.body;

  if (!formData) {
    return res.status(400).json({ error: 'Missing formData' });
  }

  try {
    const prompt = buildTripPrompt(formData);

    const jsonStr = await callGroqWithRetry(prompt);
    const itinerary = JSON.parse(jsonStr);

    if (!itinerary.tripTitle || !itinerary.destination || !itinerary.dailyPlans) {
      throw new Error('Invalid Groq response: missing required fields');
    }

    res.json({ itinerary });
  } catch (error) {
    console.error('❌ Error generating trip:', error.message || error);
    console.error('Full error:', JSON.stringify(error, null, 2));
    res.status(500).json({ error: error.message || 'Failed to generate trip' });
  }
});

/**
 * Builds the Groq prompt from form data.
 */
function buildTripPrompt(formData) {
  let prompt = `Generate a personalized travel itinerary for a ${formData.tripType?.toLowerCase() || 'leisure'} trip to ${formData.destination} for ${formData.duration} days with a ${formData.budget} budget. ${formData.numberOfMembers > 1 ? `This trip is for ${formData.numberOfMembers} people.` : 'This is a solo trip.'} The response must be in ${formData.language || 'English'}.

IMPORTANT: Provide detailed cost estimates for ALL activities, daily plans, and overall budget breakdown.

Budget Guidelines for ${formData.numberOfMembers || 1} person${(formData.numberOfMembers || 1) > 1 ? 's' : ''}:
- Low Budget: $${50 * (formData.numberOfMembers || 1)}-${100 * (formData.numberOfMembers || 1)} per day
- Medium Budget: $${100 * (formData.numberOfMembers || 1)}-${200 * (formData.numberOfMembers || 1)} per day
- High Budget: $${200 * (formData.numberOfMembers || 1)}+ per day

Please ensure all costs are realistic for ${formData.destination}.`;

  if (formData.sustainability) {
    prompt += ` SUSTAINABILITY FOCUS: Prioritize eco-friendly options.`;
  }

  return prompt;
}

// SMTP transporter using provided Gmail credentials
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'edigarahul2005@gmail.com',
    pass: 'bszy zuik odph ndjs',
  },
});

// Verify transporter on startup
transporter.verify((error) => {
  if (error) {
    console.error('❌ SMTP connection failed:', error.message);
  } else {
    console.log('✅ SMTP server is ready to send emails');
  }
});

/**
 * Generates a beautiful HTML document for the itinerary.
 */
function generateItineraryHTML(itinerary) {
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
  });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${itinerary.tripTitle}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 800px;
      margin: 0 auto;
      padding: 30px;
      background: #ffffff;
    }
    .header {
      text-align: center;
      padding: 30px 20px;
      background: linear-gradient(135deg, #059669 0%, #10b981 50%, #34d399 100%);
      color: white;
      border-radius: 16px;
      margin-bottom: 30px;
    }
    .header h1 { font-size: 28px; margin-bottom: 8px; }
    .header p { font-size: 16px; opacity: 0.9; }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 16px;
      margin-bottom: 30px;
    }
    .info-card {
      text-align: center;
      padding: 20px 12px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 12px;
    }
    .info-card .label { font-size: 12px; color: #6b7280; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .info-card .value { font-size: 20px; font-weight: 700; color: #059669; margin-top: 6px; }
    .day-section {
      margin-bottom: 24px;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
      page-break-inside: avoid;
    }
    .day-header {
      background: #059669;
      color: white;
      padding: 14px 20px;
      font-size: 18px;
      font-weight: 700;
    }
    .day-summary {
      padding: 12px 20px;
      background: #f9fafb;
      color: #6b7280;
      font-style: italic;
      border-bottom: 1px solid #e5e7eb;
    }
    .activities { padding: 16px 20px; }
    .activity {
      padding: 14px;
      margin-bottom: 12px;
      border-left: 4px solid #10b981;
      background: #f8fafc;
      border-radius: 0 8px 8px 0;
    }
    .activity:last-child { margin-bottom: 0; }
    .activity-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .activity-name { font-weight: 700; font-size: 15px; color: #1f2937; }
    .activity-type {
      background: #10b981;
      color: white;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 11px;
      font-weight: 600;
    }
    .activity-desc { color: #4b5563; font-size: 14px; line-height: 1.5; }
    .activity-cost { margin-top: 8px; font-weight: 700; color: #059669; font-size: 14px; }
    .budget-section {
      margin-top: 30px;
      padding: 24px;
      background: #f0fdf4;
      border: 2px solid #10b981;
      border-radius: 12px;
      text-align: center;
    }
    .budget-title { font-size: 20px; font-weight: 700; color: #065f46; margin-bottom: 16px; }
    .budget-total {
      font-size: 32px;
      font-weight: 800;
      color: #059669;
      margin-top: 12px;
    }
    .footer {
      margin-top: 40px;
      text-align: center;
      color: #9ca3af;
      font-size: 13px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
    }
    @media print {
      body { padding: 15px; }
      .day-section { break-inside: avoid; }
      .activity { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>✈️ ${itinerary.tripTitle}</h1>
    <p>Your personalized travel itinerary</p>
  </div>

  <div class="info-grid">
    <div class="info-card">
      <div class="label">Destination</div>
      <div class="value" style="font-size:16px">${itinerary.destination}</div>
    </div>
    <div class="info-card">
      <div class="label">Duration</div>
      <div class="value">${itinerary.duration} Days</div>
    </div>
    <div class="info-card">
      <div class="label">Total Cost</div>
      <div class="value" style="font-size:16px">${formatCurrency(itinerary.totalEstimatedCost || 0)}</div>
    </div>
    <div class="info-card">
      <div class="label">Points</div>
      <div class="value">${itinerary.pointsEarned || 0}</div>
    </div>
  </div>

  ${(itinerary.dailyPlans || []).map(day => `
    <div class="day-section">
      <div class="day-header">Day ${day.day}: ${day.title}</div>
      <div class="day-summary">${day.summary}</div>
      <div class="activities">
        ${(day.activities || []).map(a => `
          <div class="activity">
            <div class="activity-header">
              <span class="activity-name">${a.name}</span>
              <span class="activity-type">${a.type}</span>
            </div>
            <div class="activity-desc">${a.description}</div>
            ${a.estimatedCost ? `<div class="activity-cost">💰 ${formatCurrency(a.estimatedCost)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  `).join('')}

  <div class="budget-section">
    <div class="budget-title">💼 Budget Summary</div>
    <div>Daily Average: ${formatCurrency(Math.round((itinerary.totalEstimatedCost || 0) / (itinerary.duration || 1)))}</div>
    <div class="budget-total">Total: ${formatCurrency(itinerary.totalEstimatedCost || 0)}</div>
  </div>

  <div class="footer">
    <p>Generated on ${currentDate} by AI Trip Planner</p>
    <p>Powered by AI • Travel responsibly 🌿</p>
  </div>
</body>
</html>`;
}

/**
 * Generates a PDF buffer from an itinerary using Puppeteer.
 */
async function generatePDF(itinerary) {
  const html = generateItineraryHTML(itinerary);
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '20px', right: '20px', bottom: '20px', left: '20px' },
  });
  await browser.close();
  return pdfBuffer;
}

/**
 * POST /api/send-itinerary-email
 * Directly generates PDF + sends email (no queue).
 */
app.post('/api/send-itinerary-email', async (req, res) => {
  const { itinerary, recipientEmail } = req.body;

  if (!itinerary || !recipientEmail) {
    return res.status(400).json({ error: 'Missing itinerary or recipientEmail' });
  }

  try {
    console.log(`📄 Generating PDF for "${itinerary.tripTitle}"...`);
    const pdfBuffer = await generatePDF(itinerary);
    console.log(`✅ PDF Generated (${Math.round(pdfBuffer.length / 1024)} KB)`);

    const sanitized = itinerary.tripTitle.replace(/[^a-zA-Z0-9 ]/g, '').replace(/ /g, '_');
    const formatCurrency = (a) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a);

    await transporter.sendMail({
      from: '"AI Trip Planner ✈️" <edigarahul2005@gmail.com>',
      to: recipientEmail,
      subject: `Your Itinerary: ${itinerary.tripTitle} 🌍`,
      html: `<div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="text-align:center;padding:30px;background:linear-gradient(135deg,#059669,#10b981);border-radius:16px;margin-bottom:20px">
          <h1 style="color:#fff;margin:0;font-size:24px">✈️ Your Trip is Ready!</h1>
          <p style="color:rgba(255,255,255,.9);margin-top:8px">${itinerary.tripTitle}</p>
        </div>
        <p style="color:#374151;font-size:16px">Hi there! 👋</p>
        <p style="color:#4b5563;font-size:15px">Your itinerary for <strong>${itinerary.destination}</strong> (${itinerary.duration} days) is attached as a PDF.</p>
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:20px 0;text-align:center">
          <p style="color:#065f46;font-weight:600;margin:0">Total Estimated Cost</p>
          <p style="color:#059669;font-size:28px;font-weight:800;margin:8px 0 0 0">${formatCurrency(itinerary.totalEstimatedCost || 0)}</p>
        </div>
        <p style="color:#6b7280;font-size:13px;text-align:center;margin-top:30px">Sent via AI Trip Planner 🌿</p>
      </div>`,
      attachments: [{ filename: `${sanitized}_Itinerary.pdf`, content: pdfBuffer, contentType: 'application/pdf' }],
    });

    console.log(`📧 Email Sent to ${recipientEmail}`);
    res.json({ success: true, message: 'Itinerary emailed successfully!' });
  } catch (error) {
    console.error('❌ Email error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/share-itinerary
 * Directly generates PDF + sends sharing email (no queue).
 */
app.post('/api/share-itinerary', async (req, res) => {
  const { itinerary, recipientEmail, senderName, personalMessage } = req.body;

  if (!itinerary || !recipientEmail) {
    return res.status(400).json({ error: 'Missing itinerary or recipientEmail' });
  }

  try {
    console.log(`📄 Generating PDF for sharing "${itinerary.tripTitle}"...`);
    const pdfBuffer = await generatePDF(itinerary);
    console.log(`✅ PDF Generated (${Math.round(pdfBuffer.length / 1024)} KB)`);

    const sanitized = itinerary.tripTitle.replace(/[^a-zA-Z0-9 ]/g, '').replace(/ /g, '_');
    const formatCurrency = (a) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(a);
    const sender = senderName || 'A fellow traveler';

    await transporter.sendMail({
      from: '"AI Trip Planner ✈️" <edigarahul2005@gmail.com>',
      to: recipientEmail,
      subject: `${sender} shared a trip with you: ${itinerary.tripTitle} 🌍`,
      html: `<div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:0 auto;padding:20px">
        <div style="text-align:center;padding:30px;background:linear-gradient(135deg,#7c3aed,#8b5cf6,#a78bfa);border-radius:16px;margin-bottom:20px">
          <h1 style="color:#fff;margin:0;font-size:24px">🔗 Trip Shared With You!</h1>
          <p style="color:rgba(255,255,255,.9);margin-top:8px">${itinerary.tripTitle}</p>
        </div>
        <p style="color:#374151;font-size:16px">Hey there! 👋</p>
        <p style="color:#4b5563;font-size:15px"><strong>${sender}</strong> shared an amazing trip plan with you!</p>
        ${personalMessage ? `<div style="background:#f5f3ff;border-left:4px solid #7c3aed;border-radius:0 12px 12px 0;padding:16px;margin:16px 0">
          <p style="color:#6b7280;font-size:12px;margin:0 0 6px 0;text-transform:uppercase;font-weight:600">Personal Note</p>
          <p style="color:#374151;font-size:15px;margin:0;font-style:italic">"${personalMessage}"</p>
        </div>` : ''}
        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin:20px 0;text-align:center">
          <p style="color:#065f46;font-weight:600;margin:0">Estimated Cost</p>
          <p style="color:#059669;font-size:28px;font-weight:800;margin:8px 0 0 0">${formatCurrency(itinerary.totalEstimatedCost || 0)}</p>
        </div>
        <p style="color:#6b7280;font-size:13px;text-align:center;margin-top:30px">Shared via AI Trip Planner 🌿</p>
      </div>`,
      attachments: [{ filename: `${sanitized}_Itinerary.pdf`, content: pdfBuffer, contentType: 'application/pdf' }],
    });

    console.log(`📧 Share Email Sent to ${recipientEmail}`);
    res.json({ success: true, message: 'Trip shared successfully!' });
  } catch (error) {
    console.error('❌ Share error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Trip Planner Server running on http://localhost:${PORT}`);
  console.log(`📬 SMTP: edigarahul2005@gmail.com`);
  console.log(`🤖 AI: Groq (Llama 4 Maverick)\n`);
});
