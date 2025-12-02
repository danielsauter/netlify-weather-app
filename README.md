# 02: Backend Example - Netlify Functions

**Serverless backend proxy** - True security for sensitive API keys

👉 **For simpler projects?** See [../01-frontend-github-actions/](../01-frontend-github-actions/) for frontend-only approach

---

**⚠️ Only needed for sensitive/expensive API keys**

This example shows how to use Netlify Functions as a secure backend proxy to keep API keys completely hidden from the browser.

## When Do You Need This?

✅ **Use this method when:**
- Using paid/expensive APIs (OpenAI, Google Maps with billing)
- Payment processing APIs (Stripe, PayPal)
- APIs with sensitive data
- Production applications

❌ **You DON'T need this for:**
- Free APIs with rate limiting (OpenWeather, News API)
- Learning projects and homework
- Public data APIs

👉 **For most class projects, use the simpler [01: Frontend method](../01-frontend-github-actions/) instead.**

---

## How It Works

**Backend proxy approach** - True server-side security!

### Architecture:
```
Browser (GitHub Pages)
        ↓
Netlify Function (your proxy server)
        ↓
External API (with your secret key)
```

**Key never touches the browser!**

### What's Different from Frontend Method:
- **Frontend ([01](../01-frontend-github-actions/))**: Key is injected during deployment, visible in browser source
- **Backend (this method)**: Key stays on server, completely hidden from users

### Technologies:
- GitHub Pages (frontend hosting)
- Netlify Functions (serverless backend)
- Environment variables (secure key storage)
- CORS-enabled API proxy

---

## Setup Requirements

1. **GitHub account** (you already have this)
2. **Netlify account** (free, sign up with GitHub at netlify.com)
3. **API key** from your API provider

**No credit card required** - Netlify's free tier includes:
- 125,000 serverless function requests/month
- 100GB bandwidth
- Automatic HTTPS

---

## Project Structure

```
your-project/
├── netlify/
│   └── functions/
│       └── weather.js          # Your serverless function
├── netlify.toml                 # Netlify configuration
├── index.html                   # Your frontend
└── script.js                    # Calls the function
```

---

## Step-by-Step Setup

### 1. Create Netlify Function

Create `netlify/functions/weather.js`:

```javascript
// Netlify serverless function
exports.handler = async (event) => {
  // Enable CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight requests
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const { city } = JSON.parse(event.body);

    // API key from Netlify environment variable (secure!)
    const API_KEY = process.env.API_KEY;

    // Make request to external API
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(data)
    };

  } catch (error) {
    console.error('Function error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

### 2. Create Netlify Config

Create `netlify.toml` in project root:

```toml
[build]
  command = ""
  publish = "."

[functions]
  directory = "netlify/functions"

```

### 3. Update Your Frontend

**Before (direct API call - key exposed):**
```javascript
const API_KEY = '__API_KEY__';
const response = await fetch(
  `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`
);
```

**After (calls your Netlify function - key hidden):**
```javascript
const response = await fetch('/.netlify/functions/weather', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ city: city })
});
```

### 4. Deploy to Netlify

**Option A: Netlify UI (Easiest)**

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and sign in with GitHub
3. Click "Add new site" → "Import an existing project"
4. Choose your GitHub repository
5. Build settings: (leave default for static site)
   - Build command: (empty)
   - Publish directory: `.` or `dist`
6. Click "Deploy site"
7. After deployment, go to:
   - Site settings → Environment variables
   - Add variable: `WEATHER_API_KEY` = your actual API key
8. Trigger redeploy (Site overview → Trigger deploy)

**Option B: Netlify CLI**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login to Netlify
netlify login

# Initialize site
netlify init

# Add environment variable
netlify env:set WEATHER_API_KEY your_actual_key

# Deploy
netlify deploy --prod
```

### 5. Test Your Site

Your site will be at: `https://your-site-name.netlify.app`

Test the function:
```bash
curl -X POST https://your-site-name.netlify.app/.netlify/functions/weather \
  -H "Content-Type: application/json" \
  -d '{"city":"New York"}'
```

---

## Complete Example Files

See the files in this directory:
- `index.html` - Frontend that calls the function
- `script.js` - JavaScript that uses the proxy
- `netlify/functions/weather.js` - Serverless function

---

## Advantages of This Approach

✅ **Security**
- API key never sent to browser
- Key only exists on Netlify's servers
- Can't be stolen from source code

✅ **Free & Simple**
- No credit card required
- 125K requests/month free
- No server management

✅ **Integrated**
- Same deployment for frontend + backend
- One git push deploys everything
- Automatic HTTPS

---

## Troubleshooting

**Function not found (404)**
- Check `netlify.toml` exists
- Verify function is in `netlify/functions/`
- Redeploy after adding functions

**CORS errors**
- Check headers in function code
- Make sure preflight OPTIONS is handled
- Clear browser cache

**"API_KEY is undefined"**
- Go to Site settings → Environment variables
- Add `WEATHER_API_KEY` with your actual key
- Trigger a new deploy

**Function timeout**
- Netlify functions have 10s timeout
- Check external API is responding
- Add error handling for slow APIs

---

## Security Best Practices

- ✅ Always use environment variables for keys
- ✅ Never commit keys to git
- ✅ Add rate limiting if needed
- ✅ Validate input from frontend
- ✅ Log function usage for monitoring
- ❌ Don't expose internal API responses directly
- ❌ Don't trust frontend input without validation

---

## Cost Comparison

| Platform | Free Tier | Best For |
|----------|-----------|----------|
| **GitHub Actions** | free | Free API services |
| **Netlify Functions** | 125K requests/month | Serverless, simple APIs |
| **Render** | 1 project | Express server |

**Recommendation:** Start with GitHub Actions, move to Netlify functions if needed

---

## More Resources

- **01: Frontend Alternative**: [../01-frontend-github-actions/](../01-frontend-github-actions/) - Simpler for free APIs
- **03: Backend Alternative**: [../03-backend-express-server/](../03-backend-express-server/) - More complete backend
- **Quick Reference**: [../QUICK-REFERENCE.md](../QUICK-REFERENCE.md)
- **Main Guide**: [../README.md](../README.md)
- [Netlify Functions Docs](https://docs.netlify.com/functions/overview/)
- [OpenWeather API Docs](https://openweathermap.org/api)

---

## Questions?

- **Netlify Docs**: [docs.netlify.com/functions](https://docs.netlify.com/functions/overview/)
- **Netlify CLI Docs**: [cli.netlify.com](https://cli.netlify.com)
- **Examples**: Check the files in this directory
