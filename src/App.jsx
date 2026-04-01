import React, { useState } from 'react';

/**
 * SECURITY NOTE:
 * Do not hardcode your API key below. We use import.meta.env.VITE_HF_API_KEY 
 * to securely access the key from a .env file during local development.
 * 
 * For local development: Create a .env file and add VITE_HF_API_KEY=your_key.
 * For deployment (Netlify/Vercel): Add the VITE_HF_API_KEY variable in your project settings.
 */

const App = () => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);

  const generateImage = async (e) => {
    if (e) e.preventDefault();
    if (!prompt) return;

    setLoading(true);
    setError(null);
    setImage(null);

    try {
      const response = await fetch(
        "https://router.huggingface.co/nscale/v1/images/generations",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            response_format: "b64_json",
            prompt: prompt,
            model: "stabilityai/stable-diffusion-xl-base-1.0",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to generate image. Please try again.");
      }

      const result = await response.json();
      
      // Handle the b64_json response structure (usually result.data[0].b64_json)
      const b64Data = result.data?.[0]?.b64_json || result.images?.[0]?.b64_json;
      
      if (!b64Data) {
        throw new Error("Image data not found in response.");
      }

      setImage(`data:image/png;base64,${b64Data}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = image;
    link.download = `generated-image-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        :root {
          --primary: #6366f1;
          --primary-glow: rgba(99, 102, 241, 0.5);
          --secondary: #ec4899;
          --accent: #8b5cf6;
          --bg-dark: #030712;
          --card-bg: rgba(17, 24, 39, 0.7);
          --glass-border: rgba(255, 255, 255, 0.08);
          --text-main: #f9fafb;
          --text-muted: #9ca3af;
          --font-family: 'Plus Jakarta Sans', sans-serif;
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: var(--font-family);
          background: var(--bg-dark);
          color: var(--text-main);
          min-height: 100vh;
          overflow-x: hidden;
        }

        .app-wrapper {
          min-height: 100vh;
          display: flex;
          position: relative;
          background: radial-gradient(circle at 0% 0%, rgba(99, 102, 241, 0.15) 0%, transparent 50%),
                      radial-gradient(circle at 100% 100%, rgba(236, 48, 153, 0.1) 0%, transparent 50%),
                      radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.05) 0%, transparent 50%);
          background-attachment: fixed;
        }

        /* Animated Mesh Background Overlay */
        .app-wrapper::before {
          content: "";
          position: absolute;
          inset: 0;
          background: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
          opacity: 0.03;
          pointer-events: none;
        }

        .sidebar {
          width: 260px;
          background: rgba(17, 24, 39, 0.4);
          backdrop-filter: blur(20px);
          border-right: 1px solid var(--glass-border);
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          z-index: 10;
        }

        .logo {
          font-size: 1.5rem;
          font-weight: 800;
          background: linear-gradient(to right, #818cf8, #f472b6);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .nav-items {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .nav-item.active {
          background: rgba(99, 102, 241, 0.1);
          color: var(--primary);
        }

        .nav-item:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.03);
        }

        .main-content {
          flex: 1;
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow-y: auto;
          padding: 2rem;
          z-index: 1;
        }

        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 3rem;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 1rem;
          background: rgba(255, 255, 255, 0.03);
          padding: 0.5rem 1rem;
          border-radius: 2rem;
          border: 1px solid var(--glass-border);
        }

        .avatar {
          width: 32px;
          height: 32px;
          background: var(--primary);
          border-radius: 50%;
        }

        .generator-card {
          max-width: 800px;
          width: 100%;
          margin: 0 auto;
          background: var(--card-bg);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border: 1px solid var(--glass-border);
          border-radius: 2.5rem;
          padding: 3rem;
          box-shadow: 0 40px 100px -20px rgba(0, 0, 0, 0.6);
          position: relative;
          overflow: hidden;
        }

        /* Ambient Card Glow */
        .generator-card::after {
          content: "";
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at center, var(--primary) 0%, transparent 70%);
          opacity: 0.03;
          pointer-events: none;
        }

        h1 {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1rem;
          letter-spacing: -0.05em;
          text-align: center;
        }

        .subtitle {
          color: var(--text-muted);
          text-align: center;
          margin-bottom: 3rem;
          font-size: 1.125rem;
        }

        .input-wrapper {
          position: relative;
          margin-bottom: 2.5rem;
        }

        input {
          width: 100%;
          background: rgba(0, 0, 0, 0.4);
          border: 2px solid var(--glass-border);
          border-radius: 1.25rem;
          padding: 1.5rem 1.75rem;
          color: white;
          font-size: 1.125rem;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          outline: none;
          font-family: inherit;
        }

        input:focus {
          border-color: var(--primary);
          background: rgba(0, 0, 0, 0.5);
          box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.15);
        }

        .action-bar {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          margin-top: 1.5rem;
        }

        button {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          border: none;
          border-radius: 1rem;
          padding: 1rem 2.5rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.1rem;
          box-shadow: 0 8px 24px -6px var(--primary-glow);
        }

        button:hover:not(:disabled) {
          transform: translateY(-2px);
          filter: brightness(1.1);
          box-shadow: 0 16px 32px -8px var(--primary-glow);
        }

        button:disabled {
          opacity: 0.4;
          cursor: not-allowed;
          box-shadow: none;
        }

        .secondary-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--glass-border);
          box-shadow: none;
        }

        .secondary-btn:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.1);
        }

        .preview-section {
          margin-top: 4rem;
          border-radius: 2rem;
          overflow: hidden;
          background: rgba(0, 0, 0, 0.4);
          aspect-ratio: 16 / 9;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          border: 1px solid var(--glass-border);
          box-shadow: inset 0 0 40px rgba(0,0,0,0.4);
        }

        .preview-section img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          animation: scaleIn 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes scaleIn {
          from { opacity: 0; transform: scale(1.1); filter: blur(20px); }
          to { opacity: 1; transform: scale(1); filter: blur(0); }
        }

        .shimmer {
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }

        .loader-box {
          position: absolute;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        .spinner {
          width: 48px;
          height: 48px;
          border: 4px solid rgba(255, 255, 255, 0.1);
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .placeholder-text {
          color: var(--text-muted);
          font-weight: 500;
          opacity: 0.6;
        }

        @media (max-width: 1024px) {
          .sidebar { display: none; }
        }

        @media (max-width: 640px) {
          .main-content { padding: 1rem; }
          .generator-card { padding: 2rem 1.5rem; }
          h1 { font-size: 2.25rem; }
        }
      `}</style>

      <aside className="sidebar">
        <div className="logo">
          <div className="avatar" style={{width: 24, height: 24}}></div>
          SynthArt AI
        </div>
        <nav className="nav-items">
          <a href="#" className="nav-item active">
            <span>✨</span> Generator
          </a>
          <a href="#" className="nav-item">
            <span>🖼️</span> Gallery
          </a>
          <a href="#" className="nav-item">
            <span>⚡</span> Subscriptions
          </a>
          <a href="#" className="nav-item">
            <span>⚙️</span> Settings
          </a>
        </nav>
      </aside>

      <main className="main-content">
        <header className="header">
          <div className="breadcrumb">Dashboard / Generator</div>
          <div className="user-profile">
            <div className="avatar"></div>
            <span>Premium Plan</span>
          </div>
        </header>

        <section className="generator-card">
          <h1>Creative Studio</h1>
          <p className="subtitle">High-fidelity AI image generation powered by Stable Diffusion XL</p>

          <form onSubmit={generateImage}>
            <div className="input-wrapper">
              <input
                type="text"
                placeholder="What masterpiece should I create today?"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={loading}
              />
              <div className="action-bar">
                {image && !loading && (
                  <button 
                    type="button" 
                    className="secondary-btn"
                    onClick={handleDownload}
                  >
                    Download
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={loading || !prompt.trim()}
                >
                  {loading ? (
                    <>
                      <div className="spinner" style={{width: 18, height: 18, borderWidth: 3}}></div>
                      Processing...
                    </>
                  ) : (
                    "Generate Image"
                  )}
                </button>
              </div>
            </div>
          </form>

          {error && (
            <div style={{
              marginTop: '1rem',
              padding: '1rem',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.2)',
              color: '#fca5a5',
              borderRadius: '1rem',
              textAlign: 'center'
            }}>
              {error}
            </div>
          )}

          <div className="preview-section">
            {loading ? (
              <>
                <div className="shimmer"></div>
                <div className="loader-box">
                  <div className="spinner"></div>
                  <p className="placeholder-text">Rendering your vision...</p>
                </div>
              </>
            ) : image ? (
              <img src={image} alt={prompt} />
            ) : (
              <p className="placeholder-text">Your creation will appear here</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default App;
