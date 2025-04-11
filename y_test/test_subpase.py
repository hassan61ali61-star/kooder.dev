"""
Complete Supabase Authentication & Token Extraction Application

This app provides:
1. A login button to authenticate with Supabase (GitHub/GitLab)
2. Automatic extraction and verification of the JWT token
3. Detection of provider tokens from Supabase

Setup:
1. Create a .env file with your Supabase credentials:
   SUPABASE_URL=https://your-project-id.supabase.co
   SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_KEY=your-supabase-service-role-key
   APP_URL=http://localhost:5000 (change if running on a different URL)

2. Install required packages:
   pip install flask requests python-dotenv

3. Run this application:
   python app.py

4. Open http://localhost:5000 in your browser
"""

from flask import Flask, request, jsonify, render_template, redirect, url_for, session
import requests
import os
import json
import base64
from functools import wraps
import secrets
from urllib.parse import urlencode
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
app.secret_key = secrets.token_hex(16)  # For session management

# Get Supabase credentials from environment variables
SUPABASE_URL = "https://itfmemhnvkilnfqdmaye.supabase.co"
SUPABASE_SERVICE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTcyMjAxNzY0OCwiZXhwIjoyMDM3NTkzNjQ4fQ.Di9NYjxF-eVBJ-7h5oE7f3LkH9afqvdowyNTT6lkFxg'
SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml0Zm1lbWhudmtpbG5mcWRtYXllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjIwMTc2NDgsImV4cCI6MjAzNzU5MzY0OH0.KEXgWSNZ2mj5RGwxPMZrHayYx6FzYtBg0S6WL2vpxLs'

APP_URL = os.getenv("APP_URL", "http://localhost:5000")

if not SUPABASE_URL or not SUPABASE_ANON_KEY or not SUPABASE_SERVICE_KEY:
    print("Missing Supabase credentials. Please set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_KEY in .env file.")

# Set up routes
@app.route('/')
def index():
    """Home page with authentication button"""
    is_authenticated = 'user_id' in session
    return render_template('index.html', 
                           is_authenticated=is_authenticated,
                           supabase_url=SUPABASE_URL,
                           supabase_anon_key=SUPABASE_ANON_KEY,
                           app_url=APP_URL)

@app.route('/auth-callback')
def auth_callback():
    """Handle the callback from Supabase OAuth"""
    return render_template('auth_callback.html',
                           supabase_url=SUPABASE_URL,
                           supabase_anon_key=SUPABASE_ANON_KEY)

@app.route('/api/set-session', methods=['POST'])
def set_session():
    """API endpoint to save authentication data in session"""
    data = request.json
    
    # Print the GitHub token to the terminal for verification
    if 'provider_token' in data:
        print("\n" + "="*50)
        print("GITHUB PROVIDER TOKEN RECEIVED:")
        print(data['provider_token'])
        print("="*50 + "\n")
    
    # Store login data in session
    session['user_id'] = data.get('user_id')
    session['access_token'] = data.get('access_token')
    session['provider_token'] = data.get('provider_token')  # Store the GitHub token!
    session['user_info'] = data.get('user_info', {})
    
    return jsonify({"success": True})

@app.route('/dashboard')
def dashboard():
    """Protected dashboard page shown after authentication"""
    if 'user_id' not in session:
        return redirect(url_for('index'))
    
    # We'll pass the JWT token and provider token to the template
    return render_template('dashboard.html', 
                          jwt_token=session.get('access_token', ''),
                          provider_token=session.get('provider_token', ''),
                          user_info=session.get('user_info', {}))

@app.route('/api/test-github-token', methods=['POST'])
def test_github_token():
    """Test if the GitHub token works by making a simple API call"""
    token = request.json.get('token')
    
    if not token:
        return jsonify({"error": "No GitHub token provided"}), 400
    
    try:
        # Try a simple GitHub API call
        response = requests.get(
            "https://api.github.com/user",
            headers={"Authorization": f"token {token}"}
        )
        
        if response.status_code == 200:
            return jsonify({
                "success": True,
                "user_data": response.json(),
                "message": "GitHub token is valid!"
            })
        else:
            return jsonify({
                "success": False,
                "status_code": response.status_code,
                "message": "GitHub token is invalid or expired",
                "response": response.text
            })
    
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500
    
@app.route('/api/logout', methods=['POST'])
def logout():
    """API endpoint to log out user"""
    session.clear()
    return jsonify({"success": True})

@app.route('/api/verify-token', methods=['POST'])
def verify_token():
    """
    Endpoint to verify a Supabase JWT token and extract provider tokens
    """
    data = request.json
    token = data.get('token', '').strip()
    
    if not token:
        return jsonify({"error": "Missing token"}), 400
    
    # Get basic info from JWT
    try:
        jwt_info = decode_jwt(token)
    except Exception as e:
        return jsonify({"error": f"Could not decode JWT: {str(e)}"}), 400
    
    # Verify the token with Supabase Admin API and get user info
    user_info = get_user_from_token(token, jwt_info.get('sub'))
    
    if not user_info or 'error' in user_info:
        return jsonify({"error": "Invalid token", "details": user_info.get('error', 'Unknown error')}), 401
    
    # Try to extract provider tokens from user info
    provider_tokens = get_provider_tokens(user_info)
    
    # Try to get identity providers, which might have tokens
    identities = get_user_identities(user_info.get('id'))
    identity_tokens = extract_tokens_from_identities(identities)
    
    # Merge tokens from different sources
    if identity_tokens:
        provider_tokens.update(identity_tokens)
    
    # Try the admin API to get the session for additional tokens
    session_tokens = get_tokens_from_session(user_info.get('id'))
    if session_tokens:
        provider_tokens.update(session_tokens)
    
    return jsonify({
        "user_id": user_info.get('id'),
        "email": user_info.get('email'),
        "provider_tokens_found": bool(provider_tokens),
        "provider_tokens": provider_tokens,
        "available_providers": user_info.get('providers', []),
        "identities_found": len(identities),
        "jwt_info": jwt_info,
        # Include raw user data for inspection, but remove any sensitive fields
        "user_info_excerpt": {
            key: value for key, value in user_info.items() 
            if key in ['email', 'providers', 'raw_user_meta_data', 'raw_app_meta_data']
        }
    })

def decode_jwt(token):
    """Basic JWT decoding function"""
    try:
        # Get the payload part (second part)
        payload_part = token.split('.')[1]
        
        # Fix padding if needed
        padding_needed = len(payload_part) % 4
        if padding_needed:
            payload_part += '=' * (4 - padding_needed)
            
        # Decode base64
        decoded_bytes = base64.urlsafe_b64decode(payload_part)
        payload = json.loads(decoded_bytes.decode('utf-8'))
        
        return payload
    except Exception as e:
        print(f"Error decoding JWT: {str(e)}")
        raise ValueError(f"Failed to decode JWT: {str(e)}")

def get_user_from_token(token, sub=None):
    """
    Verify a Supabase JWT token and get the associated user information
    
    This tries multiple approaches:
    1. Using the token to call the user endpoint
    2. Using the admin API to get the user by ID
    """
    # Method 1: Use the token directly
    try:
        response = requests.get(
            f"{SUPABASE_URL}/auth/v1/user",
            headers={
                "apikey": SUPABASE_SERVICE_KEY,
                "Authorization": f"Bearer {token}"
            }
        )
        
        if response.status_code == 200:
            return response.json()
    except Exception as e:
        print(f"Error with direct token approach: {str(e)}")
    
    # Method 2: Use admin API with user ID from JWT
    if sub:
        try:
            admin_response = requests.get(
                f"{SUPABASE_URL}/auth/v1/admin/users/{sub}",
                headers={
                    "apikey": SUPABASE_SERVICE_KEY,
                    "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}"
                }
            )
            
            if admin_response.status_code == 200:
                return admin_response.json()
            else:
                print(f"Admin API error: {admin_response.status_code} - {admin_response.text}")
        except Exception as e:
            print(f"Error with admin API approach: {str(e)}")
    
    # Method 3: Try to use admin API to get user by JWT
    try:
        response = requests.post(
            f"{SUPABASE_URL}/auth/v1/admin/users/get-user-by-jwt",
            headers={
                "apikey": SUPABASE_SERVICE_KEY,
                "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}",
                "Content-Type": "application/json"
            },
            json={"jwt": token}
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"Get-user-by-jwt error: {response.status_code} - {response.text}")
    except Exception as e:
        print(f"Error with get-user-by-jwt approach: {str(e)}")
    
    return {"error": "Could not retrieve user information"}

def get_provider_tokens(user_info):
    """Try to extract provider tokens from user info"""
    provider_tokens = {}
    
    # Check in standard locations
    raw_app_meta = user_info.get('raw_app_meta_data', {})
    raw_user_meta = user_info.get('raw_user_meta_data', {})
    
    # Check for tokens in various possible locations
    possible_token_keys = ['provider_token', 'access_token', 'oauth_token', 'token']
    
    for key in possible_token_keys:
        if raw_app_meta and key in raw_app_meta:
            provider_tokens[f"app_meta_{key}"] = raw_app_meta[key]
        if raw_user_meta and key in raw_user_meta:
            provider_tokens[f"user_meta_{key}"] = raw_user_meta[key]
    
    # Check for provider-specific tokens
    for provider in ['github', 'gitlab', 'google']:
        # Check if provider-specific tokens exist in metadata
        provider_key = f"{provider}_token"
        
        if raw_app_meta and provider_key in raw_app_meta:
            provider_tokens[provider] = raw_app_meta[provider_key]
        if raw_user_meta and provider_key in raw_user_meta:
            provider_tokens[provider] = raw_user_meta[provider_key]
    
    return provider_tokens

def get_user_identities(user_id):
    """Get the identity providers for a user (which might contain tokens)"""
    if not user_id:
        return []
        
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}"
    }
    
    try:
        response = requests.get(
            f"{SUPABASE_URL}/auth/v1/admin/users/{user_id}/identities",
            headers=headers
        )
        
        if response.status_code == 200:
            return response.json()
        else:
            print(f"Failed to get user identities: {response.status_code} - {response.text}")
            return []
    except Exception as e:
        print(f"Error getting user identities: {str(e)}")
        return []

def extract_tokens_from_identities(identities):
    """Try to extract tokens from the user's identities data"""
    tokens = {}
    
    for identity in identities:
        provider = identity.get('provider')
        
        # Check various possible token field names
        token_fields = ['access_token', 'token', 'oauth_token', 'provider_token']
        
        for field in token_fields:
            if field in identity and identity[field]:
                tokens[f"{provider}_{field}"] = identity[field]
                
        # Also check if there's a token in the identity data
        identity_data = identity.get('identity_data', {})
        for field in token_fields:
            if field in identity_data and identity_data[field]:
                tokens[f"{provider}_identity_data_{field}"] = identity_data[field]
    
    return tokens

def get_tokens_from_session(user_id):
    """Try to get provider tokens from the user's session"""
    if not user_id:
        return {}
        
    headers = {
        "apikey": SUPABASE_SERVICE_KEY,
        "Authorization": f"Bearer {SUPABASE_SERVICE_KEY}"
    }
    
    try:
        # Try to get the user's sessions
        response = requests.get(
            f"{SUPABASE_URL}/auth/v1/admin/users/{user_id}/sessions",
            headers=headers
        )
        
        if response.status_code != 200:
            print(f"Failed to get user sessions: {response.status_code} - {response.text}")
            return {}
            
        sessions = response.json()
        if not sessions or len(sessions) == 0:
            return {}
            
        # Check the most recent session for provider tokens
        tokens = {}
        latest_session = sessions[0]  # Assumes sorted by most recent
        
        # Look for provider tokens in the session data
        for provider in ['github', 'gitlab', 'google']:
            provider_key = f"{provider}_token"
            if provider_key in latest_session:
                tokens[f"session_{provider}"] = latest_session[provider_key]
                
        # Also check general token fields
        token_fields = ['provider_token', 'access_token', 'oauth_token']
        for field in token_fields:
            if field in latest_session:
                tokens[f"session_{field}"] = latest_session[field]
                
        return tokens
        
    except Exception as e:
        print(f"Error getting tokens from session: {str(e)}")
        return {}

if __name__ == '__main__':
    # Ensure templates directory exists
    os.makedirs('templates', exist_ok=True)
    
    # Create templates if they don't exist
    template_path = os.path.join('templates', 'index.html')
    if not os.path.exists(template_path):
        with open(template_path, 'w') as f:
            f.write("""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Supabase Auth & Token Extractor</title>
    <script src="https://unpkg.com/@supabase/supabase-js@2"></script>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            color: #333;
        }
        .container {
            background-color: #f9f9f9;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            margin-top: 20px;
        }
        h1 {
            color: #333;
            border-bottom: 2px solid #5c6bc0;
            padding-bottom: 10px;
        }
        button {
            background-color: #5c6bc0;
            color: white;
            border: none;
            padding: 12px 20px;
            border-radius: 4px;
            font-size: 16px;
            cursor: pointer;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            transition: all 0.3s ease;
        }
        button:hover {
            background-color: #3f51b5;
        }
        .github-button {
            background-color: #24292e;
        }
        .github-button:hover {
            background-color: #000;
        }
        .gitlab-button {
            background-color: #fc6d26;
        }
        .gitlab-button:hover {
            background-color: #e24329;
        }
        .button-row {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        .loading {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid rgba(255,255,255,.3);
            border-radius: 50%;
            border-top-color: #fff;
            animation: spin 1s ease-in-out infinite;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .error {
            color: #d32f2f;
            background-color: #ffebee;
            padding: 10px;
            border-radius: 4px;
            margin-top: 20px;
            border-left: 4px solid #d32f2f;
        }
        .info {
            background-color: #e3f2fd;
            padding: 15px;
            border-radius: 4px;
            margin: 15px 0;
            border-left: 4px solid #2196f3;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Supabase Auth & Token Extractor</h1>
        
        <div class="info">
            <p>This app helps determine if GitHub/GitLab provider tokens can be retrieved from Supabase.</p>
            <p>Click one of the buttons below to authenticate with Supabase using GitHub or GitLab.</p>
            <p>After successful authentication, the app will automatically extract and verify your JWT token.</p>
        </div>
        
        <div id="auth-section">
            <h2>Authentication</h2>
            <div class="button-row">
                <button id="github-login" class="github-button">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
                        <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.092.682-.217.682-.481 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.699 1.028 1.592 1.028 2.683 0 3.841-2.337 4.687-4.565 4.935.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12c0-5.523-4.477-10-10-10z"></path>
                    </svg>
                    Sign in with GitHub
                </button>
                
                <button id="gitlab-login" class="gitlab-button">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white">
                        <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"></path>
                    </svg>
                    Sign in with GitLab
                </button>
            </div>
            
            <div id="loading" style="display: none; margin-top: 20px;">
                <div class="loading"></div> Authenticating...
            </div>
            
            <div id="error-message" class="error" style="display: none;"></div>
        </div>
    </div>

    <script>
        // Initialize Supabase client
        const supabase = supabase.createClient(
            "{{ supabase_url }}",
            "{{ supabase_anon_key }}"
        );
        
        // Handle GitHub login
        document.getElementById('github-login').addEventListener('click', async () => {
            toggleLoading(true);
            try {
                const { data, error } = await supabase.auth.signInWithOAuth({
                    provider: 'github',
                    options: {
                        redirectTo: '{{ app_url }}/auth-callback'
                    }
                });
                
                if (error) throw error;
            } catch (error) {
                console.error('Error during GitHub login:', error);
                showError(error.message || 'Failed to authenticate with GitHub');
                toggleLoading(false);
            }
        });
        
        // Handle GitLab login
        document.getElementById('gitlab-login').addEventListener('click', async () => {
            toggleLoading(true);
            try {
                const { data, error } = await supabase.auth.signInWithOAuth({
                    provider: 'gitlab',
                    options: {
                        redirectTo: '{{ app_url }}/auth-callback'
                    }
                });
                
                if (error) throw error;
            } catch (error) {
                console.error('Error during GitLab login:', error);
                showError(error.message || 'Failed to authenticate with GitLab');
                toggleLoading(false);
            }
        });
        
        // Helper functions
        function toggleLoading(show) {
            document.getElementById('loading').style.display = show ? 'block' : 'none';
            document.getElementById('github-login').disabled = show;
            document.getElementById('gitlab-login').disabled = show;
        }
        
        function showError(message) {
            const errorEl = document.getElementById('error-message');
            errorEl.textContent = message;
            errorEl.style.display = 'block';
        }
        
        // Check if user is already authenticated
        async function checkExistingSession() {
            const { data: { session } } = await supabase.auth.getSession();
            if (session) {
                console.log("User is already authenticated");
                // Store user data and redirect to dashboard
                const userData = {
                    user_id: session.user.id,
                    access_token: session.access_token,
                    user_info: session.user
                };
                
                try {
                    const response = await fetch('/api/set-session', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(userData)
                    });
                    
                    if (response.ok) {
                        window.location.href = '/dashboard';
                    }
                } catch (error) {
                    console.error("Error setting session:", error);
                }
            }
        }
        
        // Check for existing session when page loads
        checkExistingSession();
    </script>
</body>
</html>
            """)
    
    callback_template_path = os.path.join('templates', 'auth_callback.html')
    if not os.path.exists(callback_template_path):
        with open(callback_template_path, 'w') as f:
            f.write("""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Authentication Callback</title>
    <script src="https://unpkg.com/@supabase/supabase-js@2"></script>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            flex-direction: column;
        }
        .container {
            width: 100%;
            text-align: center;
        }
        .loading {
            display: inline-block;
            width: 50px;
            height: 50px;
            border: 5px solid rgba(92, 107, 192, 0.3);
            border-radius: 50%;
            border-top-color: #5c6bc0;
            animation: spin 1s ease-in-out infinite;
            margin-bottom: 20px;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        .message {
            font-size: 18px;
            color: #333;
        }
        .error {
            color: #d32f2f;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="loading"></div>
        <div class="message">Completing authentication...</div>
        <div id="error" class="error" style="display: none;"></div>
    </div>
    
    <script>
        // Initialize Supabase client
        const supabase = supabase.createClient(
            "{{ supabase_url }}",
            "{{ supabase_anon_key }}"
        );
        
        async function handleAuthCallback() {
            try {
                // Try to get session from URL
                const { data, error } = await supabase.auth.getSession();
                
                if (error) {
                    throw error;
                }
                
                if (!data.session) {
                    throw new Error("No session found");
                }
                
                // Session found - store it on server and redirect
                console.log("Authentication successful, storing session...");
                
                const userData = {
                    user_id: data.session.user.id,
                    access_token: data.session.access_token,
                    user_info: data.session.user
                };
                
                const response = await fetch('/api/set-session', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(userData)
                });
                
                if (!response.ok) {
                    throw new Error("Failed to set session on server");
                }
                
                // All good, redirect to dashboard
                window.location.href = '/dashboard';
                
            } catch (err) {
                console.error("Authentication error:", err);
                document.querySelector('.loading').style.display = 'none';
                document.querySelector('.message').textContent = 'Authentication failed';
                
                const errorEl = document.getElementById('error');
                errorEl.textContent = err.message || 'An error occurred during authentication';
                errorEl.style.display = 'block';
                
                // Add a back button
                const backBtn = document.createElement('button');
                backBtn.textContent = 'Back to Login';
                backBtn.style.marginTop = '20px';
                backBtn.style.padding = '10px 15px';
                backBtn.style.cursor = 'pointer';
                backBtn.addEventListener('click', () => window.location.href = '/');
                document.querySelector('.container').appendChild(backBtn);
            }
        }
        
        // Execute the callback handler when page loads
        handleAuthCallback();
    </script>
</body>
</html>
            """)
    
    dashboard_template_path = os.path.join('templates', 'dashboard.html')
    if not os.path.exists(dashboard_template_path):
        with open(dashboard_template_path, 'w') as f:
            f.write("""
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - Token Verification</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
            line-height: 1.6;
            color: #333;
        }
        .container {
            background-color: #f9f9f9;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 4px 6px rgba(0,0,0,0.1);
            margin-top: 20px;
        }
        h1, h2, h3 {
            color: #333;
        }
        h1 {
            border-bottom: 2px solid #5c6bc0;
            padding-bottom: 10px;
        }
        button {
            background-color: #5c6bc0;
            color: white;
            border: none;
            padding: 10px 16px;
            border-radius: 4px;
            font-size: 14px;
            cursor: pointer;
            transition: all 0.3s ease;
        }
        button:hover {
            background-color: #3f51b5;
        }
        button.logout {
            background-color: #f44336;
        }
        button.logout:hover {
            background-color: #d32f2f;
        }
        .loading {
            display: inline-block;
            width: 20px;
            height: 20px;
            border: 3px solid rgba(92, 107, 192, 0.3);
            border-radius: 50%;
            border-top-color: #5c6bc0;
            animation: spin 1s ease-in-out infinite;
            margin-right: 10px;
        }
        @keyframes spin {
            to { transform: rotate(360deg); }
        }
        pre {
            background-color: #f1f1f1;
            padding: 15px;
            border-radius: 4px;
            overflow-x: auto;
            font-size: 14px;
        }
        .panel {
            border: 1px solid #ddd;
            border-radius: 4px;
            margin-bottom: 15px;
        }
        .panel-header {
            background-color: #eee;
            padding: 10px 15px;
            border-bottom: 1px solid #ddd;
            font-weight: bold;
            display: flex;
            justify-content: space-between;
            align-items: center;
            cursor: pointer;
        }
        .panel-body {
            padding: 15px;
            display: none;
        }
        .expanded .panel-body {
            display: block;
        }
        .badge {
            display: inline-block;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            color: white;
        }
        .badge-success {
            background-color: #4caf50;
        }
        .badge-warning {
            background-color: #ff9800;
        }
        .user-info {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 20px;
        }
        .avatar {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            object-fit: cover;
        }
        .user-details {
            flex: 1;
        }
        .user-actions {
            display: flex;
            justify-content: space-between;
            margin-top: 20px;
        }
        .info-box {
            padding: 15px;
            border-radius: 4px;
            margin-bottom: 20px;
            border-left: 4px solid;
        }
        .info-success {
            background-color: #e8f5e9;
            border-left-color: #4caf50;
        }
        .info-warning {
            background-color: #fff8e1;
            border-left-color: #ff9800;
        }
        .info-error {
            background-color: #ffebee;
            border-left-color: #f44336;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="user-actions">
            <h1>Dashboard</h1>
            <button class="logout" id="logout-button">Logout</button>
        </div>
        
        <div class="user-info">
            <img id="user-avatar" src="" alt="User Avatar" class="avatar">
            <div class="user-details">
                <h2 id="user-name">Loading...</h2>
                <p id="user-email">Loading...</p>
            </div>
        </div>
        
        <div id="loading-section">
            <div class="loading"></div> Verifying your authentication token...
        </div>
        
        <div id="result-section" style="display: none;">
            <!-- Token verification result will be shown here -->
        </div>
        
        <div class="panel" id="jwt-panel">
            <div class="panel-header" onclick="togglePanel('jwt-panel')">
                JWT Token Information
                <span>▼</span>
            </div>
            <div class="panel-body">
                <pre id="jwt-info"></pre>
            </div>
        </div>
        
        <div class="panel" id="user-panel">
            <div class="panel-header" onclick="togglePanel('user-panel')">
                User Information
                <span>▼</span>
            </div>
            <div class="panel-body">
                <pre id="user-info"></pre>
            </div>
        </div>
    </div>

    <script>
        // Helper functions
        function togglePanel(panelId) {
            const panel = document.getElementById(panelId);
            panel.classList.toggle('expanded');
            
            // Update toggle indicator
            const indicator = panel.querySelector('.panel-header span');
            indicator.textContent = panel.classList.contains('expanded') ? '▲' : '▼';
        }
        
        function displayUserInfo(user) {
            document.getElementById('user-name').textContent = user.name || user.email || 'Anonymous User';
            document.getElementById('user-email').textContent = user.email || 'No email provided';
            
            const avatarUrl = user.picture || user.avatar_url || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y';
            document.getElementById('user-avatar').src = avatarUrl;
        }
        
        // Verify token when page loads
        async function verifyToken() {
            const token = "{{ jwt_token }}";
            if (!token) {
                showResult('error', 'No authentication token found');
                return;
            }
            
            try {
                const response = await fetch('/api/verify-token', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ token })
                });
                
                const resultData = await response.json();
                
                if (!response.ok) {
                    throw new Error(resultData.error || 'Token verification failed');
                }
                
                // Display the token verification result
                const providerTokensFound = resultData.provider_tokens_found;
                const resultType = providerTokensFound ? 'success' : 'warning';
                const resultMessage = providerTokensFound 
                    ? 'Provider tokens were found! This means your Supabase configuration is exposing these tokens.'
                    : 'No provider tokens were found in your Supabase configuration, which is good for security.';
                
                showResult(resultType, resultMessage, resultData);
                
                // Format and display JWT and user information
                document.getElementById('jwt-info').textContent = JSON.stringify(resultData.jwt_info, null, 2);
                document.getElementById('user-info').textContent = JSON.stringify(resultData.user_info_excerpt, null, 2);
                
                // Update user info from user data
                const userInfo = {{ user_info|tojson }};
                displayUserInfo(userInfo.user_metadata || userInfo);
                
            } catch (error) {
                console.error('Error verifying token:', error);
                showResult('error', `Token verification failed: ${error.message}`);
            } finally {
                document.getElementById('loading-section').style.display = 'none';
            }
        }
        
        function showResult(type, message, data = null) {
            const resultSection = document.getElementById('result-section');
            resultSection.style.display = 'block';
            
            // Create info box with appropriate styling
            const infoBox = document.createElement('div');
            infoBox.className = `info-box info-${type}`;
            
            // Create heading
            const heading = document.createElement('h3');
            heading.textContent = type === 'success' 
                ? 'Provider Tokens Found!' 
                : type === 'warning' 
                    ? 'No Provider Tokens Found' 
                    : 'Verification Error';
            infoBox.appendChild(heading);
            
            // Create message
            const messageP = document.createElement('p');
            messageP.textContent = message;
            infoBox.appendChild(messageP);
            
            // If we have provider tokens, display them
            if (data && data.provider_tokens && Object.keys(data.provider_tokens).length > 0) {
                const tokensHeading = document.createElement('h4');
                tokensHeading.textContent = 'Provider Tokens:';
                infoBox.appendChild(tokensHeading);
                
                const tokensPre = document.createElement('pre');
                tokensPre.textContent = JSON.stringify(data.provider_tokens, null, 2);
                infoBox.appendChild(tokensPre);
            }
            
            // Add explanation about what this means
            const explanationP = document.createElement('p');
            if (type === 'success') {
                explanationP.innerHTML = `<strong>What this means:</strong> Your Supabase configuration is currently exposing provider tokens. This might be useful for development but is generally not recommended for production environments for security reasons.`;
            } else if (type === 'warning') {
                explanationP.innerHTML = `<strong>What this means:</strong> This is the expected and secure behavior. Supabase is properly securing your provider tokens and not exposing them to the frontend. To use GitHub/GitLab APIs, you'll need to implement server-side middleware that verifies the Supabase JWT and retrieves the provider tokens server-side.`;
            }
            infoBox.appendChild(explanationP);
            
            // Clear previous results and add new result
            resultSection.innerHTML = '';
            resultSection.appendChild(infoBox);
        }
        
        // Handle logout
        document.getElementById('logout-button').addEventListener('click', async () => {
            try {
                // Call server to clear session
                await fetch('/api/logout', {
                    method: 'POST'
                });
                
                // Also sign out from Supabase
                const { error } = await supabase.auth.signOut();
                if (error) throw error;
                
                // Redirect to home page
                window.location.href = '/';
            } catch (error) {
                console.error('Error during logout:', error);
                alert('Failed to logout: ' + error.message);
            }
        });
        
        // Verify token when page loads
        verifyToken();
        
        // Initialize Supabase client (needed for sign out)
        const supabase = supabase.createClient(
            "{{ supabase_url }}",
            "{{ supabase_anon_key }}"
        );
    </script>
</body>
</html>
            """)
    
    print("Supabase Authentication & Token Extraction App running at http://localhost:5000")
    print(f"Supabase URL configured: {SUPABASE_URL or 'Not set - please create .env file'}")
    print(f"Keys configured: {'Yes' if SUPABASE_ANON_KEY and SUPABASE_SERVICE_KEY else 'No - please create .env file'}")
    print("\nOpen your browser to http://localhost:5000 to test")
    app.run(debug=True, port=5000)