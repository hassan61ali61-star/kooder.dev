I gave the task to another model and it adjused my code and I want you only to review the files to see if they are right and correct. you will see the origanl and the adjusted/created files.

# Task that I gave it to the model
First, Now, as you can see from these first and second pictures for one agent and user has abililty to choose model and set model for this agent. Now if I have agentic-system(means many agents Like Kooder my main agent, Executor that responsible to execute task, Designer and General_Executor) if I want to give the user ability to set one model to all these agents or one agent for every task. I'll give you pictures for the new design that i want and html for this design to help you and my codebase file. 

Html for the design:-
'''
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Multi-Agent Model Configuration</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background: #0a0a0a;
            color: #fff;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        .header {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 30px;
        }
        
        .icon-box {
            width: 40px;
            height: 40px;
            background: rgba(59, 130, 246, 0.1);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        
        .title-section h1 {
            font-size: 24px;
            margin-bottom: 4px;
        }
        
        .title-section p {
            color: #9ca3af;
            font-size: 14px;
        }
        
        .card {
            background: #111111;
            border: 1px solid #2a2a2a;
            border-radius: 12px;
            padding: 24px;
            margin-bottom: 24px;
            transition: border-color 0.2s;
        }
        
        .card:hover {
            border-color: #3a3a3a;
        }
        
        .card-header {
            margin-bottom: 20px;
        }
        
        .card-title {
            font-size: 18px;
            font-weight: 600;
            margin-bottom: 4px;
        }
        
        .card-description {
            color: #9ca3af;
            font-size: 14px;
        }
        
        .mode-selector {
            display: flex;
            gap: 8px;
            padding: 4px;
            background: #1a1a1a;
            border-radius: 10px;
            border: 1px solid #2a2a2a;
            margin-bottom: 24px;
        }
        
        .mode-btn {
            flex: 1;
            padding: 10px 16px;
            background: transparent;
            border: none;
            color: #9ca3af;
            font-size: 14px;
            font-weight: 500;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        
        .mode-btn:hover {
            color: #fff;
        }
        
        .mode-btn.active {
            background: #3b82f6;
            color: #fff;
        }
        
        .configuration-section {
            display: none;
        }
        
        .configuration-section.active {
            display: block;
            animation: fadeIn 0.3s ease-in-out;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        .form-label {
            display: block;
            font-size: 14px;
            color: #d1d5db;
            margin-bottom: 8px;
            font-weight: 500;
        }
        
        .select-input, .api-key-input {
            width: 100%;
            padding: 10px 12px;
            background: #0a0a0a;
            border: 1px solid #3a3a3a;
            border-radius: 8px;
            color: #fff;
            font-size: 14px;
            transition: all 0.2s;
        }
        
        .select-input:hover, .api-key-input:hover {
            border-color: #4a4a4a;
        }
        
        .select-input:focus, .api-key-input:focus {
            outline: none;
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
        
        .stats-row {
            display: flex;
            gap: 16px;
            padding: 16px;
            background: #0a0a0a;
            border-radius: 8px;
            margin: 20px 0;
        }
        
        .stat-item {
            flex: 1;
            text-align: center;
        }
        
        .stat-value {
            font-size: 24px;
            font-weight: 600;
            color: #3b82f6;
        }
        
        .stat-label {
            font-size: 12px;
            color: #6b7280;
            margin-top: 4px;
        }
        
        .agent-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 16px;
        }
        
        .agent-card {
            background: #0a0a0a;
            border: 1px solid #2a2a2a;
            border-radius: 10px;
            padding: 16px;
            transition: all 0.2s;
        }
        
        .agent-card:hover {
            border-color: #3b82f6;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
        }
        
        .agent-header {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 16px;
        }
        
        .agent-icon {
            width: 36px;
            height: 36px;
            background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #fff;
            font-weight: 600;
            font-size: 14px;
        }
        
        .agent-info {
            flex: 1;
        }
        
        .agent-name {
            font-weight: 600;
            font-size: 15px;
            color: #fff;
        }
        
        .agent-role {
            font-size: 12px;
            color: #6b7280;
            margin-top: 2px;
        }
        
        .agent-status {
            padding: 4px 8px;
            background: rgba(34, 197, 94, 0.1);
            border: 1px solid rgba(34, 197, 94, 0.2);
            border-radius: 4px;
            font-size: 11px;
            color: #22c55e;
            font-weight: 500;
        }
        
        .inherit-toggle {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            padding: 8px;
            background: #0a0a0a;
            border-radius: 6px;
        }
        
        .toggle-switch {
            position: relative;
            width: 40px;
            height: 20px;
            background: #2a2a2a;
            border-radius: 10px;
            cursor: pointer;
            transition: background 0.3s;
        }
        
        .toggle-switch.active {
            background: #3b82f6;
        }
        
        .toggle-slider {
            position: absolute;
            top: 2px;
            left: 2px;
            width: 16px;
            height: 16px;
            background: #fff;
            border-radius: 50%;
            transition: transform 0.3s;
        }
        
        .toggle-switch.active .toggle-slider {
            transform: translateX(20px);
        }
        
        .toggle-label {
            font-size: 13px;
            color: #9ca3af;
        }
        
        .info-box {
            background: rgba(59, 130, 246, 0.05);
            border: 1px solid rgba(59, 130, 246, 0.2);
            border-radius: 8px;
            padding: 12px;
            margin-bottom: 20px;
            display: flex;
            align-items: start;
            gap: 12px;
        }
        
        .info-icon {
            width: 20px;
            height: 20px;
            background: #3b82f6;
            border-radius: 50%;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            font-weight: bold;
            color: #fff;
        }
        
        .info-text {
            font-size: 13px;
            color: #93c5fd;
            line-height: 1.4;
        }
        
        .global-config {
            padding: 20px;
            background: #0f0f0f;
            border: 1px solid #2a2a2a;
            border-radius: 8px;
            margin-bottom: 24px;
        }
        
        
        .save-section {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid #27272a;
        }
        
        .status-indicator {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            color: #9ca3af;
        }
        
        .status-dot {
            width: 8px;
            height: 8px;
            background: #10b981;
            border-radius: 50%;
            animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
        }
        
        .btn-group {
            display: flex;
            gap: 12px;
        }
        
        .btn {
            padding: 10px 24px;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
            border: none;
        }
        
        .btn-secondary {
            background: transparent;
            border: 1px solid #27272a;
            color: #e5e7eb;
        }
        
        .btn-secondary:hover {
            border-color: #ef4444;
            color: #ef4444;
            background: rgba(239, 68, 68, 0.1);
        }
        
        .btn-primary {
            background: #3b82f6;
            color: #fff;
        }
        
        .btn-primary:hover {
            background: #2563eb;
        }
        
        .badge {
            display: inline-flex;
            padding: 2px 8px;
            background: rgba(251, 191, 36, 0.1);
            color: #fbbf24;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 600;
            margin-left: 8px;
        }
        
        .model-option {
            padding: 8px 12px;
            background: #0a0a0a;
            border: 1px solid #2a2a2a;
            border-radius: 6px;
            margin-bottom: 4px;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        
        .model-option:hover {
            background: #1a1a1a;
            border-color: #3b82f6;
        }
        
        .model-option.selected {
            background: rgba(59, 130, 246, 0.1);
            border-color: #3b82f6;
        }
        
        .model-name {
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .recommend-badge {
            padding: 2px 6px;
            background: rgba(34, 197, 94, 0.1);
            color: #22c55e;
            border: 1px solid rgba(34, 197, 94, 0.2);
            border-radius: 4px;
            font-size: 10px;
            font-weight: 500;
            margin-left: auto;
        }
        
        .model-info {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 11px;
            color: #6b7280;
            margin: 4px 0;
        }
        
        .model-dropdown {
            position: relative;
        }
        
        .model-dropdown-content {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: #0a0a0a;
            border: 1px solid #3a3a3a;
            border-radius: 8px;
            margin-top: 4px;
            padding: 8px;
            z-index: 10;
            max-height: 300px;
            overflow-y: auto;
            display: none;
        }
        
        .model-dropdown-content.show {
            display: block;
        }
        
        .disabled {
            opacity: 0.5;
            pointer-events: none;
        }
        
        .agent-config {
            transition: opacity 0.3s;
        }
        
        .agent-config.disabled {
            opacity: 0.5;
            pointer-events: none;
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <div class="icon-box">⚙️</div>
            <div class="title-section">
                <h1>Model Configuration</h1>
                <p>Configure AI models for your multi-agent system</p>
            </div>
        </div>

        <!-- Main Configuration Card -->
        <div class="card">
            <div class="card-header">
                <h2 class="card-title">Model Configuration</h2>
                <p class="card-description">Choose how to configure AI models for your agents</p>
            </div>

            <!-- Mode Selector -->
            <div class="mode-selector">
                <button class="mode-btn active" onclick="switchMode('unified')">
                    🎯 Unified Configuration
                </button>
                <button class="mode-btn" onclick="switchMode('individual')">
                    🔧 Individual Configuration
                </button>
            </div>

            <!-- Stats Row (Always Visible) -->
            <div class="stats-row">
                <div class="stat-item">
                    <div class="stat-value">4</div>
                    <div class="stat-label">Total Agents</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="models-used">1</div>
                    <div class="stat-label">Models Used</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="est-cost">~$0.02</div>
                    <div class="stat-label">Est. Cost/1K tokens</div>
                </div>
                <div class="stat-item">
                    <div class="stat-value" id="api-keys">1</div>
                    <div class="stat-label">API Keys Required</div>
                </div>
            </div>

            <!-- Unified Model Configuration -->
            <div id="unified-mode" class="configuration-section active">
                <div class="info-box">
                    <div class="info-icon">ℹ</div>
                    <div class="info-text">
                        All agents will use the same model. Simple setup, perfect for getting started or when all agents need similar capabilities.
                    </div>
                </div>
                
                <div class="global-config">
                    <h3 style="font-size: 16px; margin-bottom: 20px;">Global Model Settings</h3>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                        <div class="form-group">
                            <label class="form-label">LLM Provider</label>
                            <select class="select-input" id="global-provider" onchange="updateGlobalModels(this)">
                                <option value="anthropic">Anthropic</option>
                                <option value="openai">OpenAI</option>
                                <option value="google">Google</option>
                                <option value="custom">Custom</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label class="form-label">Model</label>
                            <div class="model-dropdown">
                                <div class="select-input" onclick="toggleModelDropdown(this)" style="cursor: pointer; display: flex; justify-content: space-between; align-items: center;">
                                    <span id="selected-model">claude-3-5-sonnet-20241022</span>
                                    <span>▼</span>
                                </div>
                                <div class="model-dropdown-content" id="global-model-dropdown">
                                    <div class="model-option selected" onclick="selectModel(this, 'claude-3-5-sonnet-20241022')">
                                        <div class="model-name">
                                            <span>claude-3-5-sonnet-20241022</span>
                                        </div>
                                        <span class="recommend-badge">Recommended</span>
                                    </div>
                                    <div class="model-info">
                                        <span>Best balance of speed, cost, and capability</span>
                                    </div>
                                    
                                    <div class="model-option" onclick="selectModel(this, 'claude-3-opus-20240229')">
                                        <div class="model-name">
                                            <span>claude-3-opus-20240229</span>
                                        </div>
                                    </div>
                                    <div class="model-info">
                                        <span>Higher cost, best for complex tasks</span>
                                    </div>
                                    
                                    <div class="model-option" onclick="selectModel(this, 'claude-3-haiku-20240307')">
                                        <div class="model-name">
                                            <span>claude-3-haiku-20240307</span>
                                        </div>
                                    </div>
                                    <div class="model-info">
                                        <span>Most cost-effective for simple tasks</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="form-group">
                        <label class="form-label">API Key for <span id="provider-name">Anthropic</span></label>
                        <input type="password" class="api-key-input" id="global-api-key" placeholder="Enter your Anthropic API key" value="••••••••••">
                        <div style="font-size: 11px; color: #22c55e; margin-top: 8px;">✓ API key is configured</div>
                    </div>
                    
                    <div id="custom-endpoint" style="display: none;">
                        <div class="form-group">
                            <label class="form-label">Custom Endpoint URL</label>
                            <input type="text" class="api-key-input" placeholder="https://api.example.com/v1">
                        </div>
                    </div>
                </div>

                <!-- Agent Status Overview -->
                <h3 style="font-size: 16px; margin-bottom: 16px;">Agent Overview</h3>
                <div class="agent-grid">
                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon">K</div>
                            <div class="agent-info">
                                <div class="agent-name">Kooder<span class="badge">MAIN</span></div>
                                <div class="agent-role">Main Orchestrator</div>
                            </div>
                            <span class="agent-status">Active</span>
                        </div>
                        <div class="inherit-toggle disabled">
                            <div class="toggle-switch">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Override Settings</span>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #10b981, #059669);">E</div>
                            <div class="agent-info">
                                <div class="agent-name">Executor</div>
                                <div class="agent-role">Task Execution</div>
                            </div>
                            <span class="agent-status">Active</span>
                        </div>
                        <div class="inherit-toggle disabled">
                            <div class="toggle-switch">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Override Settings</span>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #f59e0b, #d97706);">D</div>
                            <div class="agent-info">
                                <div class="agent-name">Designer</div>
                                <div class="agent-role">UI/UX Design</div>
                            </div>
                            <span class="agent-status">Active</span>
                        </div>
                        <div class="inherit-toggle disabled">
                            <div class="toggle-switch">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Override Settings</span>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #ec4899, #be185d);">G</div>
                            <div class="agent-info">
                                <div class="agent-name">General_Executor</div>
                                <div class="agent-role">General Tasks</div>
                            </div>
                            <span class="agent-status">Active</span>
                        </div>
                        <div class="inherit-toggle disabled">
                            <div class="toggle-switch">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Override Settings</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Individual Model Configuration -->
            <div id="individual-mode" class="configuration-section">
                <div class="info-box">
                    <div class="info-icon">ℹ</div>
                    <div class="info-text">
                        Configure a specific model for each agent based on their specialized role. Optimize performance and costs by matching models to agent capabilities.
                    </div>
                </div>

                <!-- API Keys Management Section -->
                <div class="global-config" style="margin-bottom: 24px;">
                    <h3 style="font-size: 16px; margin-bottom: 20px;">🔑 API Keys Management</h3>
                    <div class="api-keys-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
                        <div class="api-key-item">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                <label class="form-label" style="margin: 0;">Anthropic API Key</label>
                                <span style="font-size: 11px; padding: 2px 6px; background: rgba(34, 197, 94, 0.1); color: #22c55e; border-radius: 4px;">Configured</span>
                            </div>
                            <input type="password" class="api-key-input" placeholder="Enter Anthropic API key" value="••••••••••">
                        </div>
                        <div class="api-key-item">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                <label class="form-label" style="margin: 0;">OpenAI API Key</label>
                                <span style="font-size: 11px; padding: 2px 6px; background: rgba(34, 197, 94, 0.1); color: #22c55e; border-radius: 4px;">Configured</span>
                            </div>
                            <input type="password" class="api-key-input" placeholder="Enter OpenAI API key" value="••••••••••">
                        </div>
                        <div class="api-key-item">
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                                <label class="form-label" style="margin: 0;">Google API Key</label>
                                <span style="font-size: 11px; padding: 2px 6px; background: rgba(239, 68, 68, 0.1); color: #ef4444; border-radius: 4px;">Not Set</span>
                            </div>
                            <input type="password" class="api-key-input" placeholder="Enter Google API key">
                        </div>
                    </div>
                </div>

                <h3 style="font-size: 16px; margin: 24px 0 16px;">Individual Agent Configuration</h3>
                <div class="agent-grid">
                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon">K</div>
                            <div class="agent-info">
                                <div class="agent-name">Kooder<span class="badge">MAIN</span></div>
                                <div class="agent-role">Main Orchestrator</div>
                            </div>
                        </div>
                        <div class="inherit-toggle">
                            <div class="toggle-switch active" onclick="toggleInherit(this)">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Use default model</span>
                        </div>
                        <div class="agent-config disabled">
                            <div class="form-group">
                                <label class="form-label">Provider</label>
                                <select class="select-input" disabled onchange="updateModels(this)">
                                    <option value="anthropic">Anthropic</option>
                                    <option value="openai">OpenAI</option>
                                    <option value="google">Google</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Model</label>
                                <select class="select-input" disabled>
                                    <option>claude-3-opus-20240229</option>
                                    <option>claude-3-5-sonnet-20241022</option>
                                </select>
                                <span style="font-size: 11px; color: #22c55e; float: right; margin-top: 4px;">Recommended: claude-3-opus</span>
                            </div>
                            <div style="font-size: 11px; color: #22c55e; margin-top: -8px;">✓ Using Anthropic API key</div>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #10b981, #059669);">E</div>
                            <div class="agent-info">
                                <div class="agent-name">Executor</div>
                                <div class="agent-role">Task Execution</div>
                            </div>
                        </div>
                        <div class="inherit-toggle">
                            <div class="toggle-switch" onclick="toggleInherit(this)">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Use default model</span>
                        </div>
                        <div class="agent-config">
                            <div class="form-group">
                                <label class="form-label">Provider</label>
                                <select class="select-input" onchange="updateModels(this)">
                                    <option value="openai">OpenAI</option>
                                    <option value="anthropic">Anthropic</option>
                                    <option value="google">Google</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Model</label>
                                <select class="select-input">
                                    <option>gpt-4o</option>
                                    <option>gpt-4-turbo</option>
                                    <option>gpt-3.5-turbo</option>
                                </select>
                                <span style="font-size: 11px; color: #22c55e; float: right; margin-top: 4px;">Recommended: gpt-4o</span>
                            </div>
                            <div style="font-size: 11px; color: #22c55e; margin-top: -8px;">✓ Using OpenAI API key</div>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #f59e0b, #d97706);">D</div>
                            <div class="agent-info">
                                <div class="agent-name">Designer</div>
                                <div class="agent-role">UI/UX Design</div>
                            </div>
                        </div>
                        <div class="inherit-toggle">
                            <div class="toggle-switch" onclick="toggleInherit(this)">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Use default model</span>
                        </div>
                        <div class="agent-config">
                            <div class="form-group">
                                <label class="form-label">Provider</label>
                                <select class="select-input" onchange="updateModels(this)">
                                    <option value="anthropic">Anthropic</option>
                                    <option value="openai">OpenAI</option>
                                    <option value="google">Google</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Model</label>
                                <select class="select-input">
                                    <option>claude-3-opus-20240229</option>
                                    <option>claude-3-5-sonnet-20241022</option>
                                </select>
                                <span style="font-size: 11px; color: #22c55e; float: right; margin-top: 4px;">Recommended: claude-3-opus</span>
                            </div>
                            <div style="font-size: 11px; color: #22c55e; margin-top: -8px;">✓ Using Anthropic API key</div>
                        </div>
                    </div>

                    <div class="agent-card">
                        <div class="agent-header">
                            <div class="agent-icon" style="background: linear-gradient(135deg, #ec4899, #be185d);">G</div>
                            <div class="agent-info">
                                <div class="agent-name">General_Executor</div>
                                <div class="agent-role">General Tasks</div>
                            </div>
                        </div>
                        <div class="inherit-toggle">
                            <div class="toggle-switch active" onclick="toggleInherit(this)">
                                <div class="toggle-slider"></div>
                            </div>
                            <span class="toggle-label">Use default model</span>
                        </div>
                        <div class="agent-config disabled">
                            <div class="form-group">
                                <label class="form-label">Provider</label>
                                <select class="select-input" disabled onchange="updateModels(this)">
                                    <option value="anthropic">Anthropic</option>
                                    <option value="openai">OpenAI</option>
                                    <option value="google">Google</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label class="form-label">Model</label>
                                <select class="select-input" disabled>
                                    <option>claude-3-haiku-20240307</option>
                                    <option>claude-3-5-sonnet-20241022</option>
                                </select>
                                <span style="font-size: 11px; color: #22c55e; float: right; margin-top: 4px;">Recommended: claude-3-haiku</span>
                            </div>
                            <div style="font-size: 11px; color: #22c55e; margin-top: -8px;">✓ Using Anthropic API key</div>
                        </div>
                    </div>
                </div>
            </div>




        </div>

        <!-- Save Section -->
        <div class="save-section">
            <div class="status-indicator">
                <div class="status-dot"></div>
                <span>Changes will be saved when you click Save</span>
            </div>
            <div class="btn-group">
                <button class="btn btn-secondary" onclick="resetToDefaults()">Reset to Defaults</button>
                <button class="btn btn-primary">Save Configuration</button>
            </div>
        </div>
    </div>

    <script>
        function switchMode(mode) {
            // Hide all modes
            document.querySelectorAll('.configuration-section').forEach(section => {
                section.classList.remove('active');
            });
            
            // Show selected mode
            document.getElementById(mode + '-mode').classList.add('active');
            
            // Update button states
            const buttons = document.querySelectorAll('.mode-btn');
            buttons.forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            // Update stats based on mode
            updateStats(mode);
        }

        function toggleInherit(element) {
            element.classList.toggle('active');
            const card = element.closest('.agent-card');
            const agentConfig = card.querySelector('.agent-config');
            
            if (element.classList.contains('active')) {
                agentConfig.classList.add('disabled');
                agentConfig.querySelectorAll('select').forEach(select => {
                    select.disabled = true;
                });
            } else {
                agentConfig.classList.remove('disabled');
                agentConfig.querySelectorAll('select').forEach(select => {
                    select.disabled = false;
                });
            }
            
            // Update stats
            const activeMode = document.querySelector('.configuration-section.active').id;
            updateStats(activeMode.replace('-mode', ''));
        }
        
        function updateModels(providerSelect) {
            const modelSelect = providerSelect.closest('.agent-config').querySelector('select:nth-of-type(2)');
            const statusText = providerSelect.closest('.agent-config').querySelector('div:last-child');
            const provider = providerSelect.value;
            
            // Model options based on provider
            const models = {
                anthropic: [
                    'claude-3-opus-20240229',
                    'claude-3-5-sonnet-20241022',
                    'claude-3-haiku-20240307'
                ],
                openai: [
                    'gpt-4-turbo',
                    'gpt-4o',
                    'gpt-3.5-turbo',
                    'gpt-4-vision'
                ],
                google: [
                    'gemini-pro-1.5',
                    'gemini-pro',
                    'gemini-flash'
                ]
            };
            
            // Clear and populate model dropdown
            modelSelect.innerHTML = '';
            models[provider].forEach(model => {
                const option = document.createElement('option');
                option.value = model;
                option.textContent = model;
                modelSelect.appendChild(option);
            });
            
            // Update status text
            const providerName = provider.charAt(0).toUpperCase() + provider.slice(1);
            statusText.innerHTML = `✓ Using ${providerName} API key`;
        }

        function updateStats(mode) {
            const modelsUsed = document.getElementById('models-used');
            const estCost = document.getElementById('est-cost');
            const apiKeys = document.getElementById('api-keys');
            
            if (mode === 'unified') {
                modelsUsed.textContent = '1';
                estCost.textContent = '~$0.02';
                apiKeys.textContent = '1';
            } else if (mode === 'individual') {
                // Count non-default agents
                const customAgents = document.querySelectorAll('#individual-mode .toggle-switch:not(.active)').length;
                modelsUsed.textContent = Math.max(1, customAgents);
                estCost.textContent = customAgents > 2 ? '~$0.04' : '~$0.03';
                apiKeys.textContent = customAgents > 0 ? '2-3' : '1';
            }
        }

        function resetToDefaults() {
            if (confirm('Are you sure you want to reset all settings to defaults?')) {
                // Reset to unified mode
                switchMode('unified');
                
                // Reset provider and model
                document.getElementById('global-provider').value = 'anthropic';
                document.getElementById('global-model').innerHTML = `
                    <option>claude-3-5-sonnet-20241022</option>
                    <option>claude-3-opus-20240229</option>
                    <option>claude-3-haiku-20240307</option>
                `;
                
                // Reset all toggles to default
                document.querySelectorAll('.toggle-switch').forEach(toggle => {
                    toggle.classList.add('active');
                });
                
                // Show confirmation
                const btn = event.target;
                const originalText = btn.textContent;
                btn.textContent = 'Reset!';
                setTimeout(() => {
                    btn.textContent = originalText;
                }, 1500);
            }
        }

        // Add button click feedback
        document.querySelectorAll('.btn-primary').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const originalText = e.target.textContent;
                e.target.textContent = 'Saving...';
                setTimeout(() => {
                    e.target.textContent = 'Saved!';
                    setTimeout(() => {
                        e.target.textContent = originalText;
                    }, 1500);
                }, 1000);
            });
        });
    </script>
</body>
</html>
'''


=====================================================================Original_files=====================================================================
# Backend:-
## openhands\server\routes\settings.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/routes/settings.py
# Action: UPDATE
# Changes: [Correctly assign IS_NEW_USER based on model definition, minor log adjustment]

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user # Use dependency to ensure user is authenticated
# Import simplified settings models (without tokens)
from openhands.server.settings import Settings, GETSettingsModel, POSTSettingsModel # Ensure these are updated
from openhands.server.shared import SettingsStoreImpl, config # Assuming shared holds config

app = APIRouter(prefix='/api')

# Helper to convert Settings to GETSettingsModel (without token info)
def _to_get_model(settings: Settings) -> GETSettingsModel:

     get_model_data = settings.model_dump(exclude={'secrets_store'}, exclude_none=False)

     # LLM API Key masking is handled by GETSettingsModel serializer
     get_model_data['llm_api_key'] = settings.llm_api_key

     # Filter out any fields not present in GETSettingsModel definition
     valid_get_fields = GETSettingsModel.model_fields.keys()
     filtered_get_data = {k: v for k, v in get_model_data.items() if k in valid_get_fields}



     try:
         model_instance = GETSettingsModel(**filtered_get_data)
         # Log the final serialized output (as it will be sent)
         return model_instance
     except Exception as e:
         raise HTTPException(status_code=500, detail="Error preparing settings response")


# Helper to convert POSTSettingsModel to Settings instance ready for storage
def _from_post_model(post_model: POSTSettingsModel, existing_settings: Settings | None) -> Settings:
     update_data = post_model.model_dump(exclude_unset=True)

     if existing_settings:
         base_data = existing_settings.model_dump()
     else:
         default_settings_obj = Settings.from_config() or Settings()
         # Ensure IS_NEW_USER from base default is captured if needed, though it's set later
         # base_data = default_settings_obj.model_dump(exclude_defaults=False) # Use exclude_defaults=False to see all defaults
         base_data = default_settings_obj.model_dump()

     # Merge update_data onto base_data
     merged_data = {**base_data, **update_data}

     # Handle llm_api_key specifically
     if 'llm_api_key' in update_data:
         api_key_value = update_data['llm_api_key']
         if api_key_value is None:
             merged_data['llm_api_key'] = None
         elif api_key_value == "":
             merged_data['llm_api_key'] = SecretStr("")
         else:
             merged_data['llm_api_key'] = SecretStr(str(api_key_value)) if api_key_value else None # Handle potential empty string case edge?


     # IS_NEW_USER is NOT updated via POST, it's determined by load state.
     # Keep the value from base_data (which reflects existing state or initial default None).
     if 'IS_NEW_USER' in base_data:
        merged_data['IS_NEW_USER'] = base_data['IS_NEW_USER']
     else:
        merged_data['IS_NEW_USER'] = None


     try:
         final_settings = Settings(**merged_data)
         return final_settings
     except Exception as e:
         raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Error processing settings data.")


@app.get('/settings', response_model=GETSettingsModel)
async def load_settings(
    user_id: str = Depends(require_user) # Require authentication
) -> GETSettingsModel:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        loaded_settings: Settings | None = await settings_store.load()

        if loaded_settings is None:
             settings_to_return = Settings.from_config() or Settings()
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object
             settings_to_return.IS_NEW_USER = True
             # ==============================
        else:
             settings_to_return = loaded_settings
             # ===== CORRECT ASSIGNMENT =====
             # Set IS_NEW_USER on the valid Settings object loaded from DB
             settings_to_return.IS_NEW_USER = False # Mark as not new if loaded
             # ==============================

        # Convert to the GET model for the response
        get_model = _to_get_model(settings_to_return)
        return get_model

    except HTTPException as e:
         raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading settings',
        )


@app.post('/settings', status_code=status.HTTP_200_OK)
async def store_settings(
    settings_update: POSTSettingsModel, # Receive the simplified POST model
    user_id: str = Depends(require_user), # Require authentication
) -> dict[str, str]:
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")

    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)

        existing_settings = await settings_store.load()

        updated_settings = _from_post_model(settings_update, existing_settings)
        # Ensure IS_NEW_USER isn't accidentally changed during update merge
        if existing_settings:
            updated_settings.IS_NEW_USER = existing_settings.IS_NEW_USER # Preserve original load status
        else:
            updated_settings.IS_NEW_USER = False # If creating new, they are no longer new after this save



        # Update sandbox config if needed
        if hasattr(updated_settings, 'remote_runtime_resource_factor') and \
           updated_settings.remote_runtime_resource_factor is not None:
            if hasattr(config, 'sandbox') and config.sandbox and hasattr(config.sandbox, 'remote_runtime_resource_factor'):
                 config.sandbox.remote_runtime_resource_factor = (
                     updated_settings.remote_runtime_resource_factor
                 )



        await settings_store.store(updated_settings)
        return {'message': 'Settings stored successfully'}

    except HTTPException as e:
         raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error storing settings: {e}',
        ) from e
'''

## openhands\server\settings.py:-
'''
# FILE STATUS: COMPLETE
# Path: openhands/server/settings.py
# Action: UPDATE
# Changes: [Added IS_NEW_USER field to Settings and GETSettingsModel]

from __future__ import annotations

from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions (excluding provider tokens)
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent') # Provide defaults if possible
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    remote_runtime_resource_factor: int | None = Field(default=1) # Provide default
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None) # Default to None to trigger consent form
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    # ===== ADDED FIELD =====
    IS_NEW_USER: bool | None = Field(default=None) # Default to None initially
    # =======================

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        # Return masked value or null
        return pydantic_encoder(llm_api_key) if llm_api_key else None

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config (excluding tokens)."""
        try:
             app_config = load_app_config()
             llm_config: LLMConfig = app_config.get_llm_config()
             security = app_config.security
             settings = Settings(
                 language='en',
                 agent=app_config.default_agent,
                 max_iterations=app_config.max_iterations,
                 security_analyzer=security.security_analyzer,
                 confirmation_mode=security.confirmation_mode,
                 llm_model=llm_config.model,
                 llm_api_key=llm_config.api_key, # Still load default key if present
                 llm_base_url=llm_config.base_url,
                 remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
                 # IS_NEW_USER will default to None here, to be set by route logic
             )
             logger.debug(f"[Settings.from_config] Generated defaults: {settings.model_dump(exclude_defaults=False)}")
             return settings
        except Exception as e:
             logger.error(f"Error creating default Settings from config: {e}")
             # Return a basic default instance or None
             return Settings() # Return basic defaults if loading fails


# POST model should only contain fields the frontend can modify
class POSTSettingsModel(BaseModel):
    """
    Settings fields updatable via POST requests (excluding tokens).
    Make fields optional as frontend might send only changed values.
    """
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None # Frontend sends string or null
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: str | None = None # Accept string, convert to SecretStr in route logic
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    # IS_NEW_USER is not set via POST

    model_config = {
        'extra': 'ignore' # Ignore extra fields sent by frontend
    }


# GET model should reflect what frontend needs to display
class GETSettingsModel(BaseModel):
    """
    Settings fields returned via GET requests (excluding tokens).
    """
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None # Allow null
    confirmation_mode: bool | None = None
    llm_model: str | None = None
    llm_api_key: SecretStr | None = None # Keep SecretStr for GET, serializer handles masking
    llm_base_url: str | None = None
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    # ===== ADDED FIELD =====
    IS_NEW_USER: bool | None = None # Frontend expects this
    # =======================

    model_config = {
         'arbitrary_types_allowed': True, # Allow SecretStr
    }

    # Keep LLM API Key serializer for masking
    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        # Always mask for GET requests unless explicitly told otherwise (which is unlikely)
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None
'''

## openhands\storage\settings\supabase_settings_store.py:-
'''
# FILE STATUS: UPDATED
# Path: openhands/storage/settings/supabase_settings_store.py
# Action: REPLACE
# Changes: [Refactored to match new Settings model and align with FileSettingsStore pattern]

from __future__ import annotations

import json

from supabase import AsyncClient
from postgrest import APIResponse

from openhands.core.logger import openhands_logger as logger
from openhands.core.config.app_config import AppConfig
from openhands.server.settings import Settings
from openhands.storage.settings.settings_store import SettingsStore

# Remove direct import of supabase_client global
# Instead, we'll import get_supabase() in get_instance method

SUPABASE_SETTINGS_TABLE = "settings"

class SupabaseSettingsStore(SettingsStore):
    """
    A Supabase-based implementation of the SettingsStore interface.
    Uses the official supabase-py async client to store and retrieve settings.
    """

    def __init__(self, client: AsyncClient, user_id: str):
        """
        Initialize the store with the Supabase async client and user ID.
        
        Args:
            client: The Supabase AsyncClient instance
            user_id: The user ID to associate with settings data
        """
        # Keep validation minimal to match FileSettingsStore style
        self.supabase_client = client
        self.user_id = user_id
        self.table_name = SUPABASE_SETTINGS_TABLE
        logger.debug(f"SupabaseSettingsStore initialized for user_id: {user_id}")

    @classmethod
    async def get_instance(
        cls, config: AppConfig, user_id: str
    ) -> SupabaseSettingsStore:
        """
        Create a new SupabaseSettingsStore instance.
        
        Args:
            config: The application configuration
            user_id: The user ID to associate with settings
            
        Returns:
            A new SupabaseSettingsStore instance
        """
        logger.debug(f"Creating SupabaseSettingsStore instance for user_id: {user_id}")
        
        # Use the get_supabase() helper which handles initialization if needed
        from openhands.server.shared import get_supabase
        
        client = await get_supabase()
        if client is None:
            logger.error("Failed to get Supabase client via get_supabase()")
            raise RuntimeError("Supabase client not available")
            
        return SupabaseSettingsStore(client, user_id)

    async def load(self) -> Settings | None:
        """
        Load settings from Supabase for the current user.
        
        Returns:
            Settings object if found, None otherwise
        """
        if not self.user_id:
            logger.warning("Cannot load settings: No user_id provided")
            return None

        try:
            logger.debug(f"Loading settings for user_id: {self.user_id}")
            
            # Verify the client is available
            if not self.supabase_client:
                logger.error("Supabase client is None in load() method")
                return None
                
            try:
                resp = await (
                    self.supabase_client.table(self.table_name)
                    .select("settings")
                    .eq("user_id", self.user_id)
                    .maybe_single()
                    .execute()
                )
                
                # Check if resp is None before trying to access data
                if resp is None:
                    logger.error(f"Supabase query returned None instead of a response object")
                    return None
                    
                if not resp.data:
                    logger.info(f"No settings found for user_id: {self.user_id}")
                    return None
                    
                if not isinstance(resp.data, dict) or "settings" not in resp.data or resp.data["settings"] is None:
                    logger.warning(f"Invalid settings data format for user_id: {self.user_id}")
                    return None
                    
                settings_data = resp.data["settings"]
                
                try:
                    # Pydantic V2 automatically handles SecretStr deserialization
                    # This matches the pattern in FileSettingsStore
                    settings = Settings(**settings_data)
                    return settings
                except Exception as e:
                    # Match the error logging pattern from FileSettingsStore
                    logger.error(f"Error loading settings: {e}", exc_info=True)
                    return None
            except Exception as query_error:
                logger.error(f"Error executing Supabase query: {query_error}", exc_info=True)
                return None
                
        except Exception as e:
            logger.error(f"Error loading settings from Supabase: {e}", exc_info=True)
            return None

    async def store(self, settings: Settings) -> None:
        """
        Store settings in Supabase for the current user.
        """
        if not self.user_id:
            logger.warning("Cannot store settings: No user_id provided")
            return

        try:
            # Verify the client is available
            if not self.supabase_client:
                logger.error("Supabase client is None in store() method")
                raise RuntimeError("Supabase client not available")

            # The context parameter ensures API keys and other secrets are properly stored
            # This matches how FileSettingsStore serializes settings
            settings_dict = settings.model_dump(mode='json', context={'expose_secrets': True})
            
            logger.debug(f"Storing settings for user_id: {self.user_id} to table: {self.table_name}")
            
            resp = await (
                self.supabase_client.table(self.table_name)
                .upsert(
                    {"user_id": self.user_id, "settings": settings_dict},
                    on_conflict="user_id"
                )
                .execute()
            )
            
            # Check for errors in the response
            # The new APIResponse doesn't have status_code attribute
            # Instead, check for error attribute or if data is None
            if hasattr(resp, 'error') and resp.error:
                logger.error(f"Error response from Supabase: {resp.error}")
                raise RuntimeError(f"Failed to store settings: {resp.error}")
            
            # If we got this far without an error, assume success
            logger.debug(f"Successfully stored settings for user_id: {self.user_id}")
                
        except Exception as e:
            logger.error(f"Error storing settings to Supabase: {e}", exc_info=True)
            raise
'''


# Frontend:-
frontend\src\routes\settings.tsx:-
'''
import { NavLink, Outlet } from "react-router";
import SettingsIcon from "#/icons/settings.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";

function SettingsScreen() {
  const { data: config } = useConfig();
  const isSaas = config?.APP_MODE === "saas";
  const billingIsEnabled = config?.FEATURE_FLAGS.ENABLE_BILLING;

  return (
    <main
      data-testid="settings-screen"
      className="bg-background min-h-screen"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <SettingsIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-gray-400">Customize your workspace and preferences</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs (only show if billing is enabled) */}
        {isSaas && billingIsEnabled && (
          <nav
            data-testid="settings-navbar"
            className="flex items-center gap-1 mb-8 bg-neutral-800 rounded-xl p-1 max-w-fit"
          >
            {[
              { to: "/settings", text: "Account Settings" },
              { to: "/settings/billing", text: "Credits & Billing" },
            ].map(({ to, text }) => (
              <NavLink
                end
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive 
                      ? "bg-white text-black shadow-sm" 
                      : "text-gray-400 hover:text-white hover:bg-neutral-700/50"
                  )
                }
              >
                {text}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Content */}
        <div className="w-full">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default SettingsScreen;
'''
## frontend\src\routes\account-settings.tsx:-
'''
/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/routes/account-settings.tsx
 * Action: UPDATE
 * Changes: [Added API Key visibility toggle with eye icon]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios';
import { BrandButton } from "#/components/features/settings/brand-button";
import { HelpLink } from "#/components/features/settings/help-link";
import { SettingsDropdownInput } from "#/components/features/settings/settings-dropdown-input";
import { SettingsInput } from "#/components/features/settings/settings-input";
import { SettingsSwitch } from "#/components/features/settings/settings-switch";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { ModelSelector } from "#/components/shared/modals/settings/model-selector";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { useAIConfigOptions } from "#/hooks/query/use-ai-config-options";
import { useConfig } from "#/hooks/query/use-config";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context";
import { AvailableLanguages } from "#/i18n";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { isCustomModel } from "#/utils/is-custom-model";
import { organizeModelsAndProviders } from "#/utils/organize-models-and-providers";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { PostSettings } from "#/types/settings";

const REMOTE_RUNTIME_OPTIONS = [
  { key: 1, label: "1x (2 core, 8G)" },
  { key: 2, label: "2x (4 core, 16G)" },
];

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<any>;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-base-secondary border border-tertiary rounded-xl p-6 hover:border-tertiary-light transition-all duration-200 ${className}`}>
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-tertiary-alt mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ status, text }: { status: 'connected' | 'active' | 'set'; text: string }) => {
  const colors = {
    connected: 'bg-success/20 text-success border-success/30',
    active: 'bg-primary/20 text-primary border-primary/30',
    set: 'bg-success/20 text-success border-success/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Custom API Key Input Component with Toggle
const ApiKeyInput = ({ 
  testId, 
  name, 
  label, 
  className = "", 
  placeholder,
  currentValue = "",
  isKeySet = false
}: {
  testId: string;
  name: string;
  label: string;
  className?: string;
  placeholder?: string;
  currentValue?: string;
  isKeySet?: boolean;
}) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [value, setValue] = React.useState("");
  const [isEditing, setIsEditing] = React.useState(false);

  // Check if the current value is masked (contains asterisks or is the hidden placeholder)
  const isMaskedValue = currentValue === "**********" || currentValue?.includes("*") || false;
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (!isEditing) {
      setIsEditing(true);
    }
  };

  const handleFocus = () => {
    if (isMaskedValue && !isEditing) {
      setIsEditing(true);
      setValue(""); // Clear the field when user starts editing a masked value
    }
  };

  // Determine what to show in the input
  let displayValue = "";
  let displayPlaceholder = placeholder;

  if (isEditing) {
    // User is actively editing - show their input
    displayValue = value;
    displayPlaceholder = "Enter new API key";
  } else if (isMaskedValue && isKeySet) {
    // Show masked value from backend
    displayValue = currentValue;
    displayPlaceholder = "";
  } else if (currentValue && !isMaskedValue) {
    // Show real value (if backend ever sends it)
    displayValue = currentValue;
    displayPlaceholder = "";
  } else {
    // No value set
    displayValue = "";
    displayPlaceholder = placeholder || "Enter your API key";
  }

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-300 mb-2">
        {label}
        {isMaskedValue && !isEditing && (
          <span className="ml-2 text-xs text-yellow-400">
            (API key is set but hidden for security - click to change)
          </span>
        )}
      </label>
      <div className="relative">
        <input
          data-testid={testId}
          name={name}
          type={showPassword ? "text" : "password"}
          value={displayValue}
          onChange={handleInputChange}
          onFocus={handleFocus}
          placeholder={displayPlaceholder}
          className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent pr-10"
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? (
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
              <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
              <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
            </svg>
          )}
        </button>
      </div>
      {isMaskedValue && !isEditing && (
        <p className="text-xs text-gray-400 mt-1">
          Your API key is securely stored. The dots you see are for security - your real key is not displayed.
        </p>
      )}
    </div>
  );
};

function AccountSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
    isLoading: isLoadingSettings,
    isDefault: isUsingDefaultSettings,
  } = useSettings();
  const { data: config } = useConfig();
  const {
    data: resources,
    isFetching: isFetchingResources,
    isSuccess: isSuccessfulResources,
  } = useAIConfigOptions();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  React.useEffect(() => {
    // Console logging removed for production
  }, [settings, isLoadingSettings, isFetchingSettings, isFetched, isSuccessfulSettings, isUsingDefaultSettings]);

  const isFetching = isLoadingSettings || isFetchingResources;
  const isSuccess = isSuccessfulSettings && isSuccessfulResources;

  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings;

  const determineWhetherToToggleAdvancedSettings = React.useCallback(() => {
    if (shouldHandleSpecialSaasCase) {
        return false; // Changed from true to false to default to basic mode
    }
    if (isSuccess && currentSettings && resources?.models) {
        const customModel = isCustomModel(resources.models, currentSettings.LLM_MODEL);
        const baseUrlChanged = currentSettings.LLM_BASE_URL !== DEFAULT_SETTINGS.LLM_BASE_URL;
        const confirmationModeChanged = currentSettings.CONFIRMATION_MODE !== DEFAULT_SETTINGS.CONFIRMATION_MODE;
        const condenserChanged = currentSettings.ENABLE_DEFAULT_CONDENSER !== DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER;
        return customModel || baseUrlChanged || confirmationModeChanged || condenserChanged;
    }
    return false;
  }, [shouldHandleSpecialSaasCase, isSuccess, currentSettings, resources?.models]);

  const isLLMKeySet = currentSettings.LLM_API_KEY === "**********";
  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [llmConfigMode, setLlmConfigMode] = React.useState<'basic' | 'advanced'>("basic");
  const [confirmationModeIsEnabled, setConfirmationModeIsEnabled] = React.useState(false);

  React.useEffect(() => {
      // Always force basic mode on load, regardless of settings complexity
      setLlmConfigMode("basic");
      
      if (currentSettings && isFetched && !isUsingDefaultSettings) {
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      } else if (isUsingDefaultSettings) {
         setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
      }
  }, [currentSettings, isFetched, isUsingDefaultSettings]);

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const modelsAndProviders = React.useMemo(
      () => organizeModelsAndProviders(resources?.models || []),
      [resources?.models]
  );

  const onSubmit = (formData: FormData) => {
      const rawFormData: Record<string, string | undefined> = {};
       formData.forEach((value, key) => {
           rawFormData[key] = value.toString();
       });

      const languageLabel = formData.get("language-input")?.toString();
      const languageValue = AvailableLanguages.find(({ label }) => label === languageLabel)?.value;
      const llmProvider = formData.get("llm-provider-input")?.toString();
      const llmModel = formData.get("llm-model-input")?.toString();
      const basicLlmModel = llmProvider && llmModel ? `${llmProvider}/${llmModel}`.toLowerCase() : undefined;
      const customLlmModel = formData.get("llm-custom-model-input")?.toString().trim() || undefined;
      const rawRemoteRuntimeResourceFactor = formData.get("runtime-settings-input")?.toString();
      const remoteRuntimeResourceFactor: number | undefined = REMOTE_RUNTIME_OPTIONS.find(
          ({ label }) => label === rawRemoteRuntimeResourceFactor
      )?.key ?? undefined;
      const userConsentsToAnalytics = formData.get("enable-analytics-switch")?.toString() === "on";
      const enableMemoryCondenser = formData.get("enable-memory-condenser-switch")?.toString() === "on";
      const enableSoundNotifications = formData.get("enable-sound-notifications-switch")?.toString() === "on";
      const llmBaseUrl = formData.get("base-url-input")?.toString().trim() || undefined;
      const llmApiKeyInput = formData.get("llm-api-key-input")?.toString();
      const agentInput = formData.get("agent-input")?.toString();
      const securityAnalyzerInput = formData.get("security-analyzer-input")?.toString() || null;

      let llmApiKey: string | null | undefined;
      if (llmApiKeyInput === "") llmApiKey = "";
      else if (llmApiKeyInput) llmApiKey = llmApiKeyInput;
      else llmApiKey = undefined;

      const finalLlmModel = shouldHandleSpecialSaasCase ? undefined : customLlmModel || basicLlmModel || currentSettings.LLM_MODEL;
      const finalLlmBaseUrl = shouldHandleSpecialSaasCase ? undefined : llmBaseUrl;
      const finalLlmApiKey = shouldHandleSpecialSaasCase ? undefined : llmApiKey;

      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_DEFAULT_CONDENSER: enableMemoryCondenser,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
          LLM_MODEL: finalLlmModel,
          LLM_BASE_URL: finalLlmBaseUrl,
          LLM_API_KEY: finalLlmApiKey,
          AGENT: agentInput,
          SECURITY_ANALYZER: confirmationModeIsEnabled ? securityAnalyzerInput : null,
          REMOTE_RUNTIME_RESOURCE_FACTOR: remoteRuntimeResourceFactor,
          CONFIRMATION_MODE: confirmationModeIsEnabled,
      };

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to save settings");
          },
      });
  };

  const handleReset = () => {
      const resetPayload: Partial<PostSettings> = {
          LLM_MODEL: DEFAULT_SETTINGS.LLM_MODEL,
          LLM_BASE_URL: DEFAULT_SETTINGS.LLM_BASE_URL,
          AGENT: DEFAULT_SETTINGS.AGENT,
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          LLM_API_KEY: "",
          CONFIRMATION_MODE: DEFAULT_SETTINGS.CONFIRMATION_MODE,
          SECURITY_ANALYZER: DEFAULT_SETTINGS.SECURITY_ANALYZER,
          REMOTE_RUNTIME_RESOURCE_FACTOR: DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR ?? undefined,
          ENABLE_DEFAULT_CONDENSER: DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
      };

      if (shouldHandleSpecialSaasCase) {
          delete resetPayload.LLM_API_KEY; delete resetPayload.LLM_BASE_URL; delete resetPayload.LLM_MODEL;
      }

      saveSettings(resetPayload, {
          onSuccess: () => {
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              if (formRef.current) formRef.current.reset();
               setLlmConfigMode("basic");
               setConfirmationModeIsEnabled(DEFAULT_SETTINGS.CONFIRMATION_MODE);
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
      try { await signOut(); posthog.reset(); }
      catch (error) {
         console.error("Logout failed:", error); displayErrorToast("Logout failed. Please try again.");
         }
  };

  if (isFetching) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="large" />
        </div>
      );
  }

  const onToggleAdvancedMode = (isToggled: boolean) => {
      const newMode = isToggled ? "advanced" : "basic";
      setLlmConfigMode(newMode);
      if (!isToggled) {
          setConfirmationModeIsEnabled(!!currentSettings.CONFIRMATION_MODE);
      }
  };

  const modelsReady = !isFetchingResources && isSuccessfulResources && modelsAndProviders;

  return (
      <>
          <form
              key={JSON.stringify(currentSettings)}
              data-testid="account-settings-form"
              ref={formRef}
              onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}
              className="space-y-6"
          >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* === LLM Configuration Card === */}
                  {!shouldHandleSpecialSaasCase && (
                      <SettingsCard
                          title="LLM Configuration"
                          description="Configure your AI model settings and preferences"
                          className="lg:col-span-2"
                      >
                          {modelsReady ? (
                              <div className="space-y-6">
                                  <div className="flex items-center justify-between">
                                      <span className="text-sm font-medium text-gray-300">Configuration Mode</span>
                                      <SettingsSwitch
                                          testId="advanced-settings-switch"
                                          key={`advanced-switch-${llmConfigMode}`}
                                          defaultIsToggled={llmConfigMode === 'advanced'}
                                          onToggle={onToggleAdvancedMode}
                                      >
                                          Advanced
                                      </SettingsSwitch>
                                  </div>

                                  {llmConfigMode === 'basic' ? (
                                      <div className="space-y-6">
                                          <ModelSelector
                                              key={`model-selector-${currentSettings.LLM_MODEL}`}
                                              models={modelsAndProviders}
                                              currentModel={currentSettings.LLM_MODEL}
                                          />
                                          <ApiKeyInput
                                              testId="llm-api-key-input"
                                              name="llm-api-key-input"
                                              label="API Key"
                                              className="w-full max-w-2xl"
                                              placeholder="Enter your API key"
                                              currentValue={currentSettings.LLM_API_KEY || ""}
                                              isKeySet={isLLMKeySet}
                                          />
                                          {isLLMKeySet && (
                                              <div className="p-3 bg-success/10 border border-success/20 rounded-lg max-w-2xl">
                                                  <div className="flex items-center justify-between">
                                                      <span className="text-sm text-success">API Key Status</span>
                                                      <StatusBadge status="set" text="Configured" />
                                                  </div>
                                              </div>
                                          )}
                                          <HelpLink
                                              testId="llm-api-key-help-link"
                                              text="Don't know your API key?"
                                              linkText="Click here for instructions"
                                              href="https://docs.all-hands.dev/modules/usage/installation#getting-an-api-key"
                                          />
                                      </div>
                                  ) : (
                                      <div className="space-y-6">
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                              <SettingsInput
                                                  testId="llm-custom-model-input"
                                                  key={`custom-model-${currentSettings.LLM_MODEL}`}
                                                  name="llm-custom-model-input"
                                                  label="Custom Model"
                                                  type="text"
                                                  defaultValue={currentSettings.LLM_MODEL || ""}
                                                  className="w-full"
                                                  placeholder="vendor/model-name-variant"
                                              />
                                              <ApiKeyInput
                                                  testId="llm-api-key-input"
                                                  name="llm-api-key-input"
                                                  label="API Key"
                                                  className="w-full"
                                                  placeholder="Enter your API key"
                                                  currentValue={currentSettings.LLM_API_KEY || ""}
                                                  isKeySet={isLLMKeySet}
                                              />
                                          </div>
                                          <SettingsInput
                                              testId="base-url-input"
                                              key={`base-url-${currentSettings.LLM_BASE_URL}`}
                                              name="base-url-input"
                                              label="Base URL"
                                              type="text"
                                              defaultValue={currentSettings.LLM_BASE_URL || ""}
                                              className="w-full max-w-2xl"
                                              placeholder="https://api.example.com/v1"
                                          />
                                          {isLLMKeySet && (
                                              <div className="p-3 bg-success/10 border border-success/20 rounded-lg max-w-2xl">
                                                  <div className="flex items-center justify-between">
                                                      <span className="text-sm text-success">API Key Status</span>
                                                      <StatusBadge status="set" text="Configured" />
                                                  </div>
                                              </div>
                                          )}
                                          <HelpLink
                                              testId="llm-api-key-help-link"
                                              text="Don't know your API key?"
                                              linkText="Click here for instructions"
                                              href="https://docs.all-hands.dev/modules/usage/installation#getting-an-api-key"
                                          />
                                      </div>
                                  )}

                                  {llmConfigMode === 'advanced' && (
                                      <div className="space-y-4 pt-4 border-t border-tertiary">
                                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                              <div className="w-full">
                                                  <SettingsDropdownInput
                                                      testId="agent-input"
                                                      key={`agent-${currentSettings.AGENT}`}
                                                      name="agent-input" 
                                                      label="Agent"
                                                      items={resources?.agents.map(a => ({ key: a, label: a })) || []}
                                                      defaultSelectedKey={currentSettings.AGENT}
                                                      isClearable={false}
                                                  />
                                              </div>
                                              {isSaas && (
                                                  <div className="w-full">
                                                      <SettingsDropdownInput
                                                          testId="runtime-settings-input"
                                                          key={`runtime-${currentSettings.REMOTE_RUNTIME_RESOURCE_FACTOR}`}
                                                          name="runtime-settings-input"
                                                          label={<>Runtime Settings (<a href="mailto:contact@all-hands.dev">contact for access</a>)</>}
                                                          items={REMOTE_RUNTIME_OPTIONS}
                                                          defaultSelectedKey={(currentSettings.REMOTE_RUNTIME_RESOURCE_FACTOR ?? 1).toString()}
                                                          isDisabled
                                                          isClearable={false}
                                                      />
                                                  </div>
                                              )}
                                          </div>
                                          <div className="space-y-3">
                                              <SettingsSwitch
                                                  testId="enable-confirmation-mode-switch"
                                                  key={`confirm-mode-${confirmationModeIsEnabled}`}
                                                  onToggle={setConfirmationModeIsEnabled}
                                                  defaultIsToggled={confirmationModeIsEnabled}
                                                  isBeta
                                              >
                                                  Enable confirmation mode
                                              </SettingsSwitch>
                                              <SettingsSwitch
                                                  testId="enable-memory-condenser-switch"
                                                  key={`condenser-${currentSettings.ENABLE_DEFAULT_CONDENSER}`}
                                                  name="enable-memory-condenser-switch"
                                                  defaultIsToggled={!!currentSettings.ENABLE_DEFAULT_CONDENSER}
                                              >
                                                  Enable memory condensation
                                              </SettingsSwitch>
                                              {confirmationModeIsEnabled && (
                                                  <div key="security-analyzer-div" className="w-full max-w-md">
                                                      <SettingsDropdownInput
                                                          testId="security-analyzer-input"
                                                          key={`analyzer-${currentSettings.SECURITY_ANALYZER ?? 'none'}`}
                                                          name="security-analyzer-input"
                                                          label="Security Analyzer"
                                                          items={resources?.securityAnalyzers.map(a => ({ key: a, label: a })) || []}
                                                          defaultSelectedKey={currentSettings.SECURITY_ANALYZER || ""}
                                                          isClearable
                                                          showOptionalTag
                                                      />
                                                  </div>
                                              )}
                                          </div>
                                      </div>
                                  )}
                              </div>
                          ) : (
                              <div className="flex justify-center items-center p-8">
                                  <LoadingSpinner size={"small"}/> 
                                  <span className="ml-2 text-tertiary-alt">Loading LLM options...</span>
                              </div>
                          )}
                      </SettingsCard>
                  )}

                  {/* === Account & Connections Card === */}
                  <SettingsCard
                      title="Account & Connections"
                      description="Manage your account and connected services"
                  >
                      <div className="space-y-4">
                          {isSaas && config?.APP_SLUG && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">GitHub Integration</span>
                                      <StatusBadge status="connected" text="Available" />
                                  </div>
                                  <Link to={`https://github.com/apps/${config.APP_SLUG}/installations/new`} target="_blank" rel="noreferrer noopener">
                                      <BrandButton type="button" variant="secondary" className="w-full">
                                          Configure GitHub App Repositories
                                      </BrandButton>
                                  </Link>
                              </div>
                          )}

                          {user?.identities && user.identities.length > 0 && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">Connected Accounts</span>
                                      <StatusBadge status="active" text="Active" />
                                  </div>
                                  <div className="space-y-1">
                                      {user.identities.map((id) => (
                                          <div key={id.provider} className="text-sm text-gray-300 capitalize">
                                              {id.provider} (as {id.identity_data?.user_name || id.identity_data?.email || '...'})
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          )}

                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={handleLogout} 
                              className="w-full hover:bg-red-600/20 hover:border-red-600 hover:text-red-500 border-neutral-600"
                          >
                              Logout
                          </BrandButton>
                      </div>
                  </SettingsCard>

                  {/* === Preferences Card === */}
                  <SettingsCard
                      title="Preferences"
                      description="Customize your workspace experience"
                  >
                      <div className="space-y-4">
                          <div className="w-full max-w-md">
                              <SettingsDropdownInput
                                  testId="language-input"
                                  key={`language-${currentSettings.LANGUAGE}`}
                                  name="language-input" 
                                  label="Language"
                                  items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                                  defaultSelectedKey={currentSettings.LANGUAGE}
                                  isClearable={false}
                              />
                          </div>

                          <div className="space-y-3">
                              <SettingsSwitch
                                  testId="enable-analytics-switch"
                                  key={`analytics-${isAnalyticsEnabled}`}
                                  name="enable-analytics-switch"
                                  defaultIsToggled={isAnalyticsEnabled ?? false}
                              > 
                                  Enable analytics 
                              </SettingsSwitch>
                              <SettingsSwitch
                                  testId="enable-sound-notifications-switch"
                                  key={`sound-${currentSettings.ENABLE_SOUND_NOTIFICATIONS}`}
                                  name="enable-sound-notifications-switch"
                                  defaultIsToggled={!!currentSettings.ENABLE_SOUND_NOTIFICATIONS}
                              > 
                                  Enable sound notifications 
                              </SettingsSwitch>
                          </div>
                      </div>
                  </SettingsCard>
              </div>

              {/* === Action Bar === */}
              <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                          <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
                      </div>
                      <div className="flex items-center gap-3">
                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={() => setResetSettingsModalIsOpen(true)}
                              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
                          >
                              Reset to defaults
                          </BrandButton>
                          <BrandButton 
                              type="submit" 
                              variant="primary" 
                              isDisabled={isSavingSettings}
                          >
                              {isSavingSettings ? "Saving..." : "Save Changes"}
                          </BrandButton>
                      </div>
                  </div>
              </div>
          </form>

          {/* === Reset Confirmation Modal === */}
          {resetSettingsModalIsOpen && (
              <ModalBackdrop onClose={() => setResetSettingsModalIsOpen(false)}>
                  <div data-testid="reset-modal" onClick={(e) => e.stopPropagation()} className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"> 
                      <p className="text-lg font-semibold">Reset Settings?</p> 
                      <p className="text-sm text-tertiary-alt">Are you sure you want to reset all settings to their default values?</p> 
                      <div className="w-full flex gap-3 mt-4"> 
                          <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetSettingsModalIsOpen(false)}>Cancel</BrandButton> 
                          <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>Reset</BrandButton> 
                      </div> 
                  </div>
              </ModalBackdrop>
          )}
      </>
  );
}

export default AccountSettings;
'''
## frontend\src\components\features\settings\styled-switch-component.tsx:-
'''
import { cn } from "#/utils/utils";

interface StyledSwitchComponentProps {
  isToggled: boolean;
}

export function StyledSwitchComponent({
  isToggled,
}: StyledSwitchComponentProps) {
  return (
    <div
      className={cn(
        "w-12 h-6 rounded-xl flex items-center p-1 cursor-pointer transition-all duration-200",
        isToggled && "justify-end bg-blue-600",
        !isToggled &&
          "justify-start bg-neutral-700 border border-neutral-600",
      )}
    >
      <div
        className={cn(
          "w-4 h-4 rounded-xl transition-all duration-200 bg-white",
        )}
      />
    </div>
  );
}
'''
## frontend\src\components\features\settings\settings-switch.tsx:-
'''
import React from "react";
import { StyledSwitchComponent } from "./styled-switch-component";

interface SettingsSwitchProps {
  testId?: string;
  name?: string;
  onToggle?: (value: boolean) => void;
  defaultIsToggled?: boolean;
  isBeta?: boolean;
}

export function SettingsSwitch({
  children,
  testId,
  name,
  onToggle,
  defaultIsToggled,
  isBeta,
}: React.PropsWithChildren<SettingsSwitchProps>) {
  const [isToggled, setIsToggled] = React.useState(defaultIsToggled ?? false);

  const handleToggle = (value: boolean) => {
    setIsToggled(value);
    onToggle?.(value);
  };

  return (
    <label className="flex items-center justify-between p-3 bg-neutral-700/30 rounded-lg border border-neutral-600/30 cursor-pointer hover:bg-neutral-700/40 transition-colors duration-200">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-white">{children}</span>
        {isBeta && (
          <span className="text-[11px] leading-4 text-black font-[500] tracking-tighter bg-white px-2 py-0.5 rounded-full">
            Beta
          </span>
        )}
      </div>
      <div className="flex items-center">
        <input
          hidden
          data-testid={testId}
          name={name}
          type="checkbox"
          onChange={(e) => handleToggle(e.target.checked)}
          defaultChecked={defaultIsToggled}
        />
        <StyledSwitchComponent isToggled={isToggled} />
      </div>
    </label>
  );
}
'''
## frontend\src\components\features\settings\settings-input.tsx:-
'''
import { cn } from "#/utils/utils";
import { OptionalTag } from "./optional-tag";

interface SettingsInputProps {
  testId?: string;
  name?: string;
  label: string;
  type: React.HTMLInputTypeAttribute;
  defaultValue?: string;
  placeholder?: string;
  showOptionalTag?: boolean;
  isDisabled?: boolean;
  startContent?: React.ReactNode;
  className?: string;
  onChange?: (value: string) => void;
}

export function SettingsInput({
  testId,
  name,
  label,
  type,
  defaultValue,
  placeholder,
  showOptionalTag,
  isDisabled,
  startContent,
  className,
  onChange,
}: SettingsInputProps) {
  return (
    <label className={cn("flex flex-col gap-2.5", className)}>
      <div className="flex items-center gap-2">
        {startContent}
        <span className="text-sm">{label}</span>
        {showOptionalTag && <OptionalTag />}
      </div>
      <input
        data-testid={testId}
        onChange={(e) => onChange?.(e.target.value)}
        name={name}
        disabled={isDisabled}
        type={type}
        defaultValue={defaultValue}
        placeholder={placeholder}
        className={cn(
          "bg-tertiary border border-[
#717888] h-10 w-full rounded p-2 placeholder:italic placeholder:text-tertiary-alt",
          "disabled:bg-[
#2D2F36] disabled:border-[
#2D2F36] disabled:cursor-not-allowed",
        )}
      />
    </label>
  );
}
'''
## frontend\src\components\features\settings\settings-dropdown-input.tsx:-
'''
import { Autocomplete, AutocompleteItem } from "@heroui/react";
import { ReactNode } from "react";
import { OptionalTag } from "./optional-tag";

interface SettingsDropdownInputProps {
  testId: string;
  label: ReactNode;
  name: string;
  items: { key: React.Key; label: string }[];
  showOptionalTag?: boolean;
  isDisabled?: boolean;
  defaultSelectedKey?: string;
  isClearable?: boolean;
}

export function SettingsDropdownInput({
  testId,
  label,
  name,
  items,
  showOptionalTag,
  isDisabled,
  defaultSelectedKey,
  isClearable,
}: SettingsDropdownInputProps) {
  return (
    <label className="flex flex-col gap-2.5 w-full max-w-xs">
      <div className="flex items-center gap-1">
        <span className="text-sm">{label}</span>
        {showOptionalTag && <OptionalTag />}
      </div>
      <Autocomplete
        aria-label={typeof label === "string" ? label : name}
        data-testid={testId}
        name={name}
        defaultItems={items}
        defaultSelectedKey={defaultSelectedKey}
        isClearable={isClearable}
        isDisabled={isDisabled}
        className="w-full"
        classNames={{
          popoverContent: "bg-card rounded-xl border border-[
#717888] shadow-lg",
        }}
        inputProps={{
          classNames: {
            inputWrapper:
              "bg-transparent border border-[
#717888] h-10 w-full rounded p-2 placeholder:italic hover:border-[
#8a94a6] focus-within:border-[
#a0aab8]",
          },
        }}
      >
        {(item) => (
          <AutocompleteItem key={item.key}>{item.label}</AutocompleteItem>
        )}
      </Autocomplete>
    </label>
  );
}
'''
## frontend\src\components\features\settings\optional-tag.tsx:-
'''
export function OptionalTag() {
  return <span className="text-xs text-tertiary-alt">(Optional)</span>;
}

'''
## frontend\src\components\features\settings\key-status-icon.tsx:-
'''
import SuccessIcon from "#/icons/success.svg?react";
import { cn } from "#/utils/utils";

interface KeyStatusIconProps {
  isSet: boolean;
}

export function KeyStatusIcon({ isSet }: KeyStatusIconProps) {
  return (
    <span data-testid={isSet ? "set-indicator" : "unset-indicator"}>
      <SuccessIcon className={cn(isSet ? "text-success" : "text-danger")} />
    </span>
  );
}

'''
## frontend\src\components\features\settings\help-link.tsx:-
'''
interface HelpLinkProps {
  testId: string;
  text: string;
  linkText: string;
  href: string;
}

export function HelpLink({ testId, text, linkText, href }: HelpLinkProps) {
  return (
    <p data-testid={testId} className="text-xs">
      {text}{" "}

        href={href}
        rel="noreferrer noopener"
        target="_blank"
        className="underline underline-offset-2"
      >
        {linkText}
      </a>
    </p>
  );
}

'''
## frontend\src\components\features\settings\brand-button.tsx:-
'''
import { cn } from "#/utils/utils";

interface BrandButtonProps {
  testId?: string;
  variant: "primary" | "secondary";
  type: React.ButtonHTMLAttributes<HTMLButtonElement>["type"];
  isDisabled?: boolean;
  className?: string;
  onClick?: () => void;
  startContent?: React.ReactNode;
}

export function BrandButton({
  testId,
  children,
  variant,
  type,
  isDisabled,
  className,
  onClick,
  startContent,
}: React.PropsWithChildren<BrandButtonProps>) {
  return (
    <button
      data-testid={testId}
      disabled={isDisabled}
      // The type is alreadt passed as a prop to the button component
      // eslint-disable-next-line react/button-has-type
      type={type}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 h-9 px-3",
        variant === "primary" && "bg-primary text-primary-foreground hover:bg-primary/90",
        variant === "secondary" && "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
        startContent && "gap-2",
        className,
      )}
    >
      {startContent}
      {children}
    </button>
  );
}
'''
## frontend\src\hooks\query\use-settings.ts:-
'''
/* eslint-disable arrow-body-style */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable object-shorthand */
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/hooks/query/use-settings.ts
 * Action: REPLACE
 * Changes: [Enhanced auth detection, Added detailed logging, Fixed settings mapping]
 */
import { useQuery } from "@tanstack/react-query";
import React from "react";
import posthog from "posthog-js";
import OpenHands from "#/api/open-hands";
// CHANGE: Import exported Settings type
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
// CHANGE: Import updated ApiSettings type
import { ApiSettings } from "#/types/settings";
import { useAuth } from "#/context/auth-context"; // Import auth context

// Map API response (ApiSettings) to frontend state type (Settings)
const mapApiSettingsToFrontend = (apiSettings: ApiSettings): Settings => {
  // console.log("[useSettings] Mapping API settings to frontend:", apiSettings);

  // Provide defaults for any field that might be null/undefined from the API
  return {
    LLM_MODEL: apiSettings.llm_model ?? DEFAULT_SETTINGS.LLM_MODEL,
    LLM_BASE_URL: apiSettings.llm_base_url ?? DEFAULT_SETTINGS.LLM_BASE_URL,
    AGENT: apiSettings.agent ?? DEFAULT_SETTINGS.AGENT,
    LANGUAGE: apiSettings.language ?? DEFAULT_SETTINGS.LANGUAGE,
    CONFIRMATION_MODE: apiSettings.confirmation_mode ?? DEFAULT_SETTINGS.CONFIRMATION_MODE,
    // Ensure null is handled correctly if analyzer is optional
    SECURITY_ANALYZER: apiSettings.security_analyzer === "" ? DEFAULT_SETTINGS.SECURITY_ANALYZER : (apiSettings.security_analyzer ?? DEFAULT_SETTINGS.SECURITY_ANALYZER),
    LLM_API_KEY: apiSettings.llm_api_key, // Keep as is (masked or null)
    REMOTE_RUNTIME_RESOURCE_FACTOR: apiSettings.remote_runtime_resource_factor ?? DEFAULT_SETTINGS.REMOTE_RUNTIME_RESOURCE_FACTOR,
    ENABLE_DEFAULT_CONDENSER: apiSettings.enable_default_condenser ?? DEFAULT_SETTINGS.ENABLE_DEFAULT_CONDENSER,
    ENABLE_SOUND_NOTIFICATIONS: apiSettings.enable_sound_notifications ?? DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
    USER_CONSENTS_TO_ANALYTICS: apiSettings.user_consents_to_analytics, // Keep null if that's the API value
    // CHANGE: Map IS_NEW_USER, defaulting to false if null/undefined
    IS_NEW_USER: apiSettings.IS_NEW_USER ?? false, // Default to false if missing
  };
};


const getSettingsQueryFn = async (): Promise<Settings | null> => {
  // console.log("[useSettings] Executing settings query function: OpenHands.getSettings()");
  try {
    const apiSettings = await OpenHands.getSettings();
    // console.log("[useSettings] API settings received:", apiSettings);

    if (!apiSettings) {
         // Handle case where API returns nothing (e.g. 204 or specific error handled upstream)
         // This case might not happen if the backend route always returns defaults or 404/500
         // console.log("[useSettings] Settings API returned no data (or null/undefined), returning null.");
         return null;
    }

    // Assuming apiSettings is the structured object from the backend GET model
    const mappedSettings = mapApiSettingsToFrontend(apiSettings);
    // console.log("[useSettings] Mapped settings:", mappedSettings);
    return mappedSettings;
  } catch (error: any) {
    // Handle 404 specifically - indicates no settings saved yet for this user
    const status = error?.response?.status || (error.message?.includes('404') ? 404 : null);
    // console.error("[useSettings] Error fetching settings:", error, "Status:", status);

    if (status === 404) {
      // console.log("[useSettings] Settings not found (404), queryFn returning null.");
      return null; // Return null to indicate no settings exist for this user
    }
    // Re-throw other errors so react-query handles them (sets isError=true)
    throw error;
  }
};

export const useSettings = () => {
  const { user, session, isLoading: isAuthLoading } = useAuth(); // Use auth context directly
  const isAuthenticated = !!user && !!session;

  // console.log("[useSettings] Hook rendered. Auth state:", {
  //   isAuthLoading,
  //   isAuthenticated,
  //   userId: user?.id,
  //   hasSession: !!session
  // });

  // Determine if the query should be enabled
  // Don't enable until auth is resolved AND user is authenticated
  const queryEnabled = !isAuthLoading && isAuthenticated;
  // console.log(`[useSettings] Query enabled state: ${queryEnabled} (AuthLoading: ${isAuthLoading}, Authenticated: ${isAuthenticated})`);

  const query = useQuery<Settings | null, Error>({
    queryKey: ['settings'], // Query key should usually be stable, doesn't need user ID if auth token handles it
    queryFn: getSettingsQueryFn,
    // Only fetch settings if auth is resolved and user is authenticated
    enabled: queryEnabled,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      // console.log(`[useSettings] Settings query retry check - failureCount: ${failureCount}, status: ${status}`);

      if (status === 404 || status === 401 || status === 403) {
        // console.log(`[useSettings] No retry for status: ${status}`);
        return false; // Don't retry these expected failures
      }
      const shouldRetry = failureCount < 2;
      // console.log(`[useSettings] Retrying (attempt ${failureCount + 1}): ${shouldRetry}`);
      return shouldRetry; // Retry other errors twice
    },
    meta: {
      disableToast: true, // Keep if needed by your toast setup
    },
  });

  // console.log("[useSettings] Tanstack query state:", {
  //   status: query.status, // 'pending', 'error', 'success'
  //   isFetching: query.isFetching,
  //   isStale: query.isStale,
  //   error: query.error,
  //   dataUpdatedAt: query.dataUpdatedAt,
  //   // data: query.data // Logging full data might be verbose
  //   dataPresent: query.data !== undefined && query.data !== null,
  //   dataIsNull: query.data === null,
  // });

  // Effect for posthog
  React.useEffect(() => {
    // Ensure data exists and is not null before checking against defaults
    if (query.isSuccess && query.data) {
      // console.log("[useSettings] Posthog effect: Query successful with data.");
      // Check if settings differ significantly from defaults to consider configured
      const settingsAreSet = query.data.LLM_MODEL !== DEFAULT_SETTINGS.LLM_MODEL ||
                             query.data.AGENT !== DEFAULT_SETTINGS.AGENT; // Add more checks if needed
      if (settingsAreSet) {
        // console.log("[useSettings] Posthog capture: user_settings_configured");
        posthog.capture('user_settings_configured');
      } else {
         // console.log("[useSettings] Posthog effect: Settings match defaults, not capturing.");
      }
    } else if (query.isSuccess && query.data === null) {
         // console.log("[useSettings] Posthog effect: Query successful but data is null (using defaults), not capturing.");
    }
  }, [query.data, query.isSuccess]);

  // Determine effective settings (fetched or default)
  let effectiveSettings: Settings;
  let isDefaultUsed = false;

  if (query.status === 'success') {
    // Query succeeded: Use fetched data if available (not null), otherwise use defaults
    effectiveSettings = query.data ?? DEFAULT_SETTINGS;
    isDefaultUsed = query.data === null; // Flag defaults being used because API returned null (404)
    // console.log(`[useSettings] Query success. Using ${isDefaultUsed ? 'DEFAULT' : 'FETCHED'} settings.`);
  } else {
    // Query is pending or errored: Use defaults temporarily
    effectiveSettings = DEFAULT_SETTINGS;
    isDefaultUsed = true; // Flag defaults are being used because query hasn't succeeded yet
    // console.log(`[useSettings] Query status is ${query.status}. Using DEFAULT settings temporarily.`);
  }

  return {
    ...query,
    data: effectiveSettings, // Always return a Settings object (fetched or default)
    // Flag indicating if defaults are being used because no settings were found (404)
    // or if the query is still pending/erroring
    isDefault: isDefaultUsed,
  };
};
'''

## frontend\src\types\settings.ts:-
'''
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/types/settings.ts
 * Action: REPLACE
 * Changes: [Made REMOTE_RUNTIME_RESOURCE_FACTOR optional/nullable in PostSettings]
 */

export type Provider = "github" | "gitlab";

// Frontend State Settings Type (No tokens)
export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null; // Allow null
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null; // Allow null
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  IS_NEW_USER?: boolean;
};

// Type matching the backend GET /api/settings response (No tokens)
export type ApiSettings = {
  llm_model: string | null;
  llm_base_url: string | null;
  agent: string | null;
  language: string | null;
  llm_api_key: string | null;
  confirmation_mode: boolean | null;
  security_analyzer: string | null;
  remote_runtime_resource_factor: number | null;
  enable_default_condenser: boolean | null;
  enable_sound_notifications: boolean | null;
  user_consents_to_analytics: boolean | null;
  IS_NEW_USER?: boolean | null;
};

// Type matching the frontend POST /api/settings request body (No tokens)
// Represents fields the user can potentially change via the form
export type PostSettings = Partial<{ // Use Partial - frontend might only send changed fields
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null; // '', value, or undefined
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string | null;
  // CHANGE: Allow number, null, or undefined (via Partial)
  REMOTE_RUNTIME_RESOURCE_FACTOR?: number | null;
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
}>;


// Type matching the backend POST /api/settings request body it expects (No tokens)
// Should align closely with PostSettings, backend handles mapping if needed
export type PostApiSettings = Partial<{ // Use Partial
  llm_model: string;
  llm_base_url: string;
  agent: string;
  language: string;
  llm_api_key: string | null; // '', value, or undefined
  confirmation_mode: boolean;
  security_analyzer: string | null;
  // CHANGE: Allow number or null from frontend (undefined removed by mapping)
  remote_runtime_resource_factor: number | null;
  enable_default_condenser: boolean;
  enable_sound_notifications: boolean;
  user_consents_to_analytics: boolean | null;
}>;
'''

## frontend\src\services\settings.ts:-
'''
/* eslint-disable prettier/prettier */
/* FILE STATUS: COMPLETE
 * Path: frontend/src/services/settings.ts
 * Action: REPLACE
 * Changes: [Added 'export' keyword to Settings type]
 */

// CHANGE: Add 'export' before the type definition
export type Settings = {
  LLM_MODEL: string;
  LLM_BASE_URL: string;
  AGENT: string;
  LANGUAGE: string;
  LLM_API_KEY: string | null;
  CONFIRMATION_MODE: boolean;
  SECURITY_ANALYZER: string;
  REMOTE_RUNTIME_RESOURCE_FACTOR: number | null;
  // REMOVE: GITHUB_TOKEN_IS_SET field (obsolete)
  ENABLE_DEFAULT_CONDENSER: boolean;
  ENABLE_SOUND_NOTIFICATIONS: boolean;
  USER_CONSENTS_TO_ANALYTICS: boolean | null;
  // REMOVE: PROVIDER_TOKENS field (obsolete)
  IS_NEW_USER?: boolean;
};

export const LATEST_SETTINGS_VERSION = 5;

// Ensure DEFAULT_SETTINGS matches the updated Settings type
export const DEFAULT_SETTINGS: Settings = {
  LLM_MODEL: "anthropic/claude-3-5-sonnet-20241022", // Check if this model ID is still valid/preferred
  LLM_BASE_URL: "",
  AGENT: "CodeActAgent",
  LANGUAGE: "en",
  LLM_API_KEY: null,
  CONFIRMATION_MODE: false,
  SECURITY_ANALYZER: "",
  REMOTE_RUNTIME_RESOURCE_FACTOR: 1,
  ENABLE_DEFAULT_CONDENSER: true,
  ENABLE_SOUND_NOTIFICATIONS: false,
  USER_CONSENTS_TO_ANALYTICS: null, // Default to null to trigger consent modal
  // REMOVE: PROVIDER_TOKENS: { github: "", gitlab: "" },
  IS_NEW_USER: true, // Keep IS_NEW_USER if needed
};

/**
 * Get the default settings
 */
export const getDefaultSettings = (): Settings => DEFAULT_SETTINGS;
'''



===========================================================================create/adjustedfiles========================================================
# Backend:-
## openhands\server\agent_config.py:-
'''
# Path: openhands/server/agent_config.py
# New file for agent configuration models

from typing import Dict, List, Optional, Literal
from pydantic import BaseModel, Field, SecretStr

# Define available agents in the system
AVAILABLE_AGENTS = ["Kooder", "Executor", "Designer", "General_Executor"]

# Agent roles and descriptions
AGENT_METADATA = {
    "Kooder": {
        "role": "Main Orchestrator",
        "icon_letter": "K",
        "is_main": True,
        "recommended_model": "claude-3-opus-20240229",
        "color_gradient": "from-blue-600 to-blue-800"
    },
    "Executor": {
        "role": "Task Execution", 
        "icon_letter": "E",
        "is_main": False,
        "recommended_model": "gpt-4o",
        "color_gradient": "from-green-600 to-green-800"
    },
    "Designer": {
        "role": "UI/UX Design",
        "icon_letter": "D", 
        "is_main": False,
        "recommended_model": "claude-3-opus-20240229",
        "color_gradient": "from-orange-600 to-orange-800"
    },
    "General_Executor": {
        "role": "General Tasks",
        "icon_letter": "G",
        "is_main": False,
        "recommended_model": "claude-3-haiku-20240307",
        "color_gradient": "from-pink-600 to-pink-800"
    }
}

class AgentModelConfig(BaseModel):
    """Configuration for a single agent's model settings"""
    agent_name: str = Field(..., description="Name of the agent")
    provider: str = Field(default="anthropic", description="LLM provider")
    model: str = Field(..., description="Model identifier")
    api_key: Optional[SecretStr] = Field(default=None, description="API key for this specific agent")
    base_url: Optional[str] = Field(default=None, description="Custom base URL if needed")
    use_default: bool = Field(default=True, description="Whether to use the default/unified model")
    
    class Config:
        json_encoders = {
            SecretStr: lambda v: v.get_secret_value() if v else None
        }

class MultiAgentConfig(BaseModel):
    """Configuration for multi-agent system"""
    configuration_mode: Literal["unified", "individual"] = Field(
        default="unified",
        description="Configuration mode: unified (all agents use same model) or individual"
    )
    
    # Global/unified settings (used when configuration_mode is "unified")
    unified_provider: str = Field(default="anthropic", description="Default provider for all agents")
    unified_model: str = Field(default="claude-3-5-sonnet-20241022", description="Default model for all agents")
    unified_api_key: Optional[SecretStr] = Field(default=None, description="Default API key")
    unified_base_url: Optional[str] = Field(default=None, description="Default base URL")
    
    # Individual agent configurations (used when configuration_mode is "individual")
    agent_configs: Dict[str, AgentModelConfig] = Field(
        default_factory=dict,
        description="Individual configuration for each agent"
    )
    
    # API keys for different providers (shared across agents)
    provider_api_keys: Dict[str, Optional[SecretStr]] = Field(
        default_factory=lambda: {
            "anthropic": None,
            "openai": None,
            "google": None,
            "custom": None
        },
        description="API keys for different providers"
    )
    
    def get_agent_config(self, agent_name: str) -> AgentModelConfig:
        """Get configuration for a specific agent"""
        if self.configuration_mode == "unified" or agent_name not in self.agent_configs:
            # Return unified configuration
            return AgentModelConfig(
                agent_name=agent_name,
                provider=self.unified_provider,
                model=self.unified_model,
                api_key=self.unified_api_key,
                base_url=self.unified_base_url,
                use_default=True
            )
        return self.agent_configs[agent_name]
    
    def set_agent_config(self, agent_name: str, config: AgentModelConfig) -> None:
        """Set configuration for a specific agent"""
        self.agent_configs[agent_name] = config
    
    def get_active_models_count(self) -> int:
        """Get count of unique models being used"""
        if self.configuration_mode == "unified":
            return 1
        
        unique_models = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if not config.use_default:
                unique_models.add(f"{config.provider}/{config.model}")
            else:
                unique_models.add(f"{self.unified_provider}/{self.unified_model}")
        return len(unique_models)
    
    def get_required_api_keys(self) -> List[str]:
        """Get list of providers that need API keys"""
        if self.configuration_mode == "unified":
            return [self.unified_provider]
        
        providers = set()
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            if config.use_default:
                providers.add(self.unified_provider)
            else:
                providers.add(config.provider)
        return list(providers)
    
    def estimate_cost_per_1k_tokens(self) -> str:
        """Estimate cost per 1K tokens based on selected models"""
        # Simplified cost estimation - you can make this more sophisticated
        cost_map = {
            "claude-3-opus-20240229": 0.015,
            "claude-3-5-sonnet-20241022": 0.003,
            "claude-3-haiku-20240307": 0.00025,
            "gpt-4o": 0.005,
            "gpt-4-turbo": 0.01,
            "gpt-3.5-turbo": 0.0005,
            "gemini-pro-1.5": 0.00125,
            "gemini-pro": 0.0005,
            "gemini-flash": 0.00015
        }
        
        total_cost = 0
        model_count = 0
        
        for agent_name in AVAILABLE_AGENTS:
            config = self.get_agent_config(agent_name)
            model_name = config.model.split('/')[-1] if '/' in config.model else config.model
            cost = cost_map.get(model_name, 0.002)  # Default cost if model not in map
            total_cost += cost
            model_count += 1
        
        avg_cost = total_cost / model_count if model_count > 0 else 0
        return f"~${avg_cost:.2f}"

# GET and POST models for API
class GETMultiAgentConfig(BaseModel):
    """Response model for GET /api/agent-config"""
    configuration_mode: str
    unified_provider: str
    unified_model: str
    unified_api_key: Optional[str]  # Masked
    unified_base_url: Optional[str]
    agent_configs: Dict[str, dict]
    provider_api_keys: Dict[str, Optional[str]]  # Masked
    
class POSTMultiAgentConfig(BaseModel):
    """Request model for POST /api/agent-config"""
    configuration_mode: Optional[str] = None
    unified_provider: Optional[str] = None
    unified_model: Optional[str] = None
    unified_api_key: Optional[str] = None
    unified_base_url: Optional[str] = None
    agent_configs: Optional[Dict[str, dict]] = None
    provider_api_keys: Optional[Dict[str, str]] = None
'''
## openhands\server\settings.py:-
'''
# Path: openhands/server/settings.py
# Updated file with multi-agent configuration support

from __future__ import annotations

from openhands.core.logger import openhands_logger as logger
from pydantic import (
    BaseModel,
    Field,
    SecretStr,
    SerializationInfo,
    field_serializer,
)
from pydantic.json import pydantic_encoder
from typing import Dict, Optional

from openhands.core.config.llm_config import LLMConfig
from openhands.core.config.utils import load_app_config
from openhands.server.agent_config import MultiAgentConfig, AgentModelConfig

class Settings(BaseModel):
    """
    Persisted settings for OpenHands sessions with multi-agent support
    """
    language: str | None = Field(default='en')
    agent: str | None = Field(default='CodeActAgent')
    max_iterations: int | None = Field(default=100)
    security_analyzer: str | None = Field(default=None)
    confirmation_mode: bool | None = Field(default=False)
    
    # Legacy single model configuration (kept for backward compatibility)
    llm_model: str | None = Field(default=None)
    llm_api_key: SecretStr | None = Field(default=None)
    llm_base_url: str | None = Field(default=None)
    
    # Multi-agent configuration
    multi_agent_config: MultiAgentConfig = Field(default_factory=MultiAgentConfig)
    
    remote_runtime_resource_factor: int | None = Field(default=1)
    enable_default_condenser: bool = Field(default=False)
    enable_sound_notifications: bool = Field(default=False)
    user_consents_to_analytics: bool | None = Field(default=None)
    sandbox_base_container_image: str | None = Field(default=None)
    sandbox_runtime_container_image: str | None = Field(default=None)
    IS_NEW_USER: bool | None = Field(default=None)

    model_config = {
        'validate_assignment': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: SecretStr | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        context = info.context
        if context and context.get('expose_secrets', False) and llm_api_key:
            return llm_api_key.get_secret_value()
        # Return masked value or null
        return "**********" if llm_api_key and llm_api_key.get_secret_value() else None
    
    @field_serializer('multi_agent_config')
    def multi_agent_config_serializer(self, config: MultiAgentConfig, info: SerializationInfo):
        """Custom serializer for multi-agent configuration."""
        context = info.context
        expose_secrets = context and context.get('expose_secrets', False)
        
        data = config.model_dump()
        
        # Mask API keys if not exposing secrets
        if not expose_secrets:
            # Mask unified API key
            if data.get('unified_api_key'):
                data['unified_api_key'] = "**********"
            
            # Mask provider API keys
            if data.get('provider_api_keys'):
                for provider in data['provider_api_keys']:
                    if data['provider_api_keys'][provider]:
                        data['provider_api_keys'][provider] = "**********"
            
            # Mask individual agent API keys
            if data.get('agent_configs'):
                for agent_name, agent_config in data['agent_configs'].items():
                    if agent_config.get('api_key'):
                        agent_config['api_key'] = "**********"
        
        return data

    def migrate_from_legacy(self):
        """Migrate from legacy single model configuration to multi-agent config"""
        if self.llm_model and not self.multi_agent_config.unified_model:
            self.multi_agent_config.unified_model = self.llm_model
            self.multi_agent_config.unified_api_key = self.llm_api_key
            self.multi_agent_config.unified_base_url = self.llm_base_url
            
            # Determine provider from model string
            if '/' in self.llm_model:
                provider = self.llm_model.split('/')[0].lower()
                self.multi_agent_config.unified_provider = provider
                # Set provider API key
                if self.llm_api_key:
                    self.multi_agent_config.provider_api_keys[provider] = self.llm_api_key

    @staticmethod
    def from_config() -> Settings | None:
        """Create default settings instance from app config."""
        try:
            app_config = load_app_config()
            llm_config: LLMConfig = app_config.get_llm_config()
            security = app_config.security
            
            # Create multi-agent config with defaults
            multi_agent_config = MultiAgentConfig()
            if llm_config.model:
                multi_agent_config.unified_model = llm_config.model
                if '/' in llm_config.model:
                    multi_agent_config.unified_provider = llm_config.model.split('/')[0].lower()
            if llm_config.api_key:
                multi_agent_config.unified_api_key = llm_config.api_key
                multi_agent_config.provider_api_keys[multi_agent_config.unified_provider] = llm_config.api_key
            if llm_config.base_url:
                multi_agent_config.unified_base_url = llm_config.base_url
            
            settings = Settings(
                language='en',
                agent=app_config.default_agent,
                max_iterations=app_config.max_iterations,
                security_analyzer=security.security_analyzer,
                confirmation_mode=security.confirmation_mode,
                llm_model=llm_config.model,
                llm_api_key=llm_config.api_key,
                llm_base_url=llm_config.base_url,
                multi_agent_config=multi_agent_config,
                remote_runtime_resource_factor=app_config.sandbox.remote_runtime_resource_factor,
            )
            return settings
        except Exception as e:
            logger.error(f"Error creating default Settings from config: {e}")
            return Settings()


# Updated POST model to include multi-agent configuration
class POSTSettingsModel(BaseModel):
    """
    Settings fields updatable via POST requests with multi-agent support.
    """
    language: str | None = None
    agent: str | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    
    # Legacy single model fields (for backward compatibility)
    llm_model: str | None = None
    llm_api_key: str | None = None
    llm_base_url: str | None = None
    
    # Multi-agent configuration
    multi_agent_config: Optional[Dict] = None
    
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None

    model_config = {
        'extra': 'ignore'
    }


# Updated GET model to include multi-agent configuration
class GETSettingsModel(BaseModel):
    """
    Settings fields returned via GET requests with multi-agent support.
    """
    language: str | None = None
    agent: str | None = None
    max_iterations: int | None = None
    security_analyzer: str | None = None
    confirmation_mode: bool | None = None
    
    # Legacy single model fields (for backward compatibility)
    llm_model: str | None = None
    llm_api_key: str | None = None  # Will be masked
    llm_base_url: str | None = None
    
    # Multi-agent configuration
    multi_agent_config: Optional[Dict] = None
    
    remote_runtime_resource_factor: int | None = None
    enable_default_condenser: bool | None = None
    enable_sound_notifications: bool | None = None
    user_consents_to_analytics: bool | None = None
    sandbox_base_container_image: str | None = None
    sandbox_runtime_container_image: str | None = None
    IS_NEW_USER: bool | None = None

    model_config = {
        'arbitrary_types_allowed': True,
    }

    @field_serializer('llm_api_key')
    def llm_api_key_serializer(self, llm_api_key: str | None, info: SerializationInfo):
        """Custom serializer for the LLM API key."""
        return "**********" if llm_api_key else None
'''
## openhands\server\routes\agent_config.py:-
'''
# Path: openhands/server/routes/agent_config.py
# New file for agent configuration routes

from fastapi import APIRouter, Request, status, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import SecretStr

from openhands.core.logger import openhands_logger as logger
from openhands.server.auth import require_user
from openhands.server.agent_config import (
    MultiAgentConfig, 
    AgentModelConfig,
    GETMultiAgentConfig,
    POSTMultiAgentConfig,
    AVAILABLE_AGENTS,
    AGENT_METADATA
)
from openhands.server.settings import Settings
from openhands.server.shared import SettingsStoreImpl, config

app = APIRouter(prefix='/api')


@app.get('/agent-config')
async def get_agent_config(
    user_id: str = Depends(require_user)
) -> GETMultiAgentConfig:
    """Get multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings: Settings | None = await settings_store.load()
        
        if settings is None:
            settings = Settings.from_config() or Settings()
            # Migrate from legacy if needed
            settings.migrate_from_legacy()
        
        multi_agent_config = settings.multi_agent_config
        
        # Convert to GET model (with masked API keys)
        response_data = {
            "configuration_mode": multi_agent_config.configuration_mode,
            "unified_provider": multi_agent_config.unified_provider,
            "unified_model": multi_agent_config.unified_model,
            "unified_api_key": "**********" if multi_agent_config.unified_api_key else None,
            "unified_base_url": multi_agent_config.unified_base_url,
            "agent_configs": {},
            "provider_api_keys": {}
        }
        
        # Process agent configs
        for agent in AVAILABLE_AGENTS:
            agent_config = multi_agent_config.get_agent_config(agent)
            response_data["agent_configs"][agent] = {
                "agent_name": agent,
                "provider": agent_config.provider,
                "model": agent_config.model,
                "api_key": "**********" if agent_config.api_key else None,
                "base_url": agent_config.base_url,
                "use_default": agent_config.use_default
            }
        
        # Process provider API keys
        for provider, key in multi_agent_config.provider_api_keys.items():
            response_data["provider_api_keys"][provider] = "**********" if key else None
        
        return GETMultiAgentConfig(**response_data)
        
    except Exception as e:
        logger.error(f"Error loading agent configuration: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail='Error loading agent configuration',
        )


@app.post('/agent-config', status_code=status.HTTP_200_OK)
async def update_agent_config(
    config_update: POSTMultiAgentConfig,
    user_id: str = Depends(require_user)
) -> dict[str, str]:
    """Update multi-agent configuration for the current user."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    try:
        settings_store = await SettingsStoreImpl.get_instance(config, user_id)
        settings: Settings | None = await settings_store.load()
        
        if settings is None:
            settings = Settings.from_config() or Settings()
            settings.migrate_from_legacy()
        
        # Update multi-agent configuration
        multi_agent_config = settings.multi_agent_config
        
        # Update configuration mode
        if config_update.configuration_mode is not None:
            multi_agent_config.configuration_mode = config_update.configuration_mode
        
        # Update unified settings
        if config_update.unified_provider is not None:
            multi_agent_config.unified_provider = config_update.unified_provider
        if config_update.unified_model is not None:
            multi_agent_config.unified_model = config_update.unified_model
        if config_update.unified_api_key is not None:
            if config_update.unified_api_key == "":
                multi_agent_config.unified_api_key = None
            else:
                multi_agent_config.unified_api_key = SecretStr(config_update.unified_api_key)
        if config_update.unified_base_url is not None:
            multi_agent_config.unified_base_url = config_update.unified_base_url
        
        # Update agent configs
        if config_update.agent_configs:
            for agent_name, agent_data in config_update.agent_configs.items():
                if agent_name in AVAILABLE_AGENTS:
                    agent_config = AgentModelConfig(
                        agent_name=agent_name,
                        provider=agent_data.get("provider", "anthropic"),
                        model=agent_data.get("model", "claude-3-5-sonnet-20241022"),
                        api_key=SecretStr(agent_data["api_key"]) if agent_data.get("api_key") else None,
                        base_url=agent_data.get("base_url"),
                        use_default=agent_data.get("use_default", True)
                    )
                    multi_agent_config.set_agent_config(agent_name, agent_config)
        
        # Update provider API keys
        if config_update.provider_api_keys:
            for provider, key in config_update.provider_api_keys.items():
                if key == "":
                    multi_agent_config.provider_api_keys[provider] = None
                elif key:
                    multi_agent_config.provider_api_keys[provider] = SecretStr(key)
        
        # Also update legacy fields for backward compatibility
        if multi_agent_config.configuration_mode == "unified":
            settings.llm_model = multi_agent_config.unified_model
            settings.llm_api_key = multi_agent_config.unified_api_key
            settings.llm_base_url = multi_agent_config.unified_base_url
        
        # Save updated settings
        await settings_store.store(settings)
        
        return {'message': 'Agent configuration updated successfully'}
        
    except Exception as e:
        logger.error(f"Error updating agent configuration: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f'Error updating agent configuration: {e}',
        )


@app.get('/agent-metadata')
async def get_agent_metadata(
    user_id: str = Depends(require_user)
) -> dict:
    """Get metadata about available agents."""
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not authenticated")
    
    return {
        "agents": AVAILABLE_AGENTS,
        "metadata": AGENT_METADATA
    }
'''



# Backend:-
## frontend\src\types\agent-config.ts:-
'''
/* eslint-disable prettier/prettier */
// Path: frontend/src/types/agent-config.ts
// Agent configuration type definitions - NO IMPORTS, NO SERVICE CODE

export type ConfigurationMode = "unified" | "individual";

export interface AgentMetadata {
  role: string;
  iconLetter: string;
  isMain: boolean;
  recommendedModel: string;
  colorGradient: string;
}

export interface AgentModelConfig {
  agentName: string;
  provider: string;
  model: string;
  apiKey: string | null;
  baseUrl: string | null;
  useDefault: boolean;
}

export interface MultiAgentConfig {
  configurationMode: ConfigurationMode;
  unifiedProvider: string;
  unifiedModel: string;
  unifiedApiKey: string | null;
  unifiedBaseUrl: string | null;
  agentConfigs: Record<string, AgentModelConfig>;
  providerApiKeys: Record<string, string | null>;
}

// API request/response types
export interface GetMultiAgentConfigResponse {
  configuration_mode: string;
  unified_provider: string;
  unified_model: string;
  unified_api_key: string | null;
  unified_base_url: string | null;
  agent_configs: Record<string, any>;
  provider_api_keys: Record<string, string | null>;
}

export interface PostMultiAgentConfig {
  configuration_mode?: string;
  unified_provider?: string;
  unified_model?: string;
  unified_api_key?: string | null;
  unified_base_url?: string | null;
  agent_configs?: Record<string, any>;
  provider_api_keys?: Record<string, string | null>;
}

// Model option interface
export interface ModelOption {
  id: string;
  name: string;
  info: string;
  recommended?: boolean;
}

// Available agents in the system
export const AVAILABLE_AGENTS = [
  "Kooder",
  "Executor",
  "Designer",
  "General_Executor",
] as const;
export type AgentName = (typeof AVAILABLE_AGENTS)[number];

// Agent metadata
export const AGENT_METADATA: Record<AgentName, AgentMetadata> = {
  Kooder: {
    role: "Main Orchestrator",
    iconLetter: "K",
    isMain: true,
    recommendedModel: "o3-2025-04-16",
    colorGradient: "from-blue-600 to-blue-800",
  },
  Executor: {
    role: "Task Execution",
    iconLetter: "E",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-green-600 to-green-800",
  },
  Designer: {
    role: "UI/UX Design",
    iconLetter: "D",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-orange-600 to-orange-800",
  },
  General_Executor: {
    role: "General Tasks",
    iconLetter: "G",
    isMain: false,
    recommendedModel: "claude-sonnet-4-20250514",
    colorGradient: "from-pink-600 to-pink-800",
  },
};

// Available models by provider - with proper typing
export const MODELS_BY_PROVIDER: Record<string, ModelOption[]> = {
  anthropic: [
    {
      id: "claude-opus-4-1-20250805",
      name: "claude-opus-4-1-20250805",
      info: "Higher cost, best for complex tasks",
    },
    {
      id: "claude-sonnet-4-20250514",
      name: "claude-sonnet-4-20250514",
      info: "Best balance of speed, cost, and capability",
      recommended: true,
    },
  ],
  openai: [
    {
    id: "o3-2025-04-16",
    name: "o3-2025-04-16",
    info: "Best model for following instructions",
    recommended: true,
    },
    {
      id: "o4-mini",
      name: "o4-mini",
      info: "Good for Medium tasks",
    },
  ],
  google: [
    {
      id: "gemini-2.5-pro",
      name: "gemini-2.5-pro",
      info: "Latest Gemini model",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
  moonshot: [
    {
      id: "moonshot/kimi-k2-0711-preview",
      name: "kimi-k2-0711-preview",
      info: "Most cost-effective for Medium tasks",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
  Qwen: [
    {
      id: "dashscope/qwen3-coder-plus-2025-07-22",
      name: "qwen3-coder-plus-2025-07-22",
      info: "Most cost-effective for Medium tasks",
    },
    // {
    //   id: "gemini-pro",
    //   name: "gemini-pro",
    //   info: "Standard Gemini model",
    // },
    // {
    //   id: "gemini-flash",
    //   name: "gemini-flash",
    //   info: "Fast, lightweight model",
    // },
  ],
};

// Helper function
export const calculateModelStats = (config: MultiAgentConfig) => {
  if (config.configurationMode === "unified") {
    return {
      modelsUsed: 1,
      estimatedCost: "~$0.02",
      apiKeysRequired: 1,
    };
  }

  const uniqueProviders = new Set<string>();
  const customAgents = Object.values(config.agentConfigs).filter(
    (c) => !c.useDefault,
  );

  Object.values(config.agentConfigs).forEach((agentConfig) => {
    uniqueProviders.add(
      agentConfig.useDefault ? config.unifiedProvider : agentConfig.provider,
    );
  });

  return {
    modelsUsed: Math.max(1, customAgents.length),
    estimatedCost: customAgents.length > 2 ? "~$0.04" : "~$0.03",
    apiKeysRequired: uniqueProviders.size,
  };
};

'''
## frontend\src\services\agent-config.ts:-
'''
// Path: frontend/src/services/agent-config.ts
// Service for agent configuration API calls

import OpenHands from '#/api/open-hands';
import { 
  MultiAgentConfig, 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig 
} from '#/types/agent-config';

class AgentConfigService {
  /**
   * Get the current multi-agent configuration
   */
  async getAgentConfig(): Promise<MultiAgentConfig> {
    try {
      const response = await OpenHands.getAgentConfig();
      // Map snake_case API response to camelCase frontend types
      return this.mapApiResponseToFrontend(response);
    } catch (error) {
      console.error('Error fetching agent configuration:', error);
      throw error;
    }
  }

  /**
   * Update the multi-agent configuration
   */
  async updateAgentConfig(config: Partial<MultiAgentConfig>): Promise<void> {
    try {
      const apiPayload = this.mapFrontendToApiPayload(config);
      await OpenHands.updateAgentConfig(apiPayload);
    } catch (error) {
      console.error('Error updating agent configuration:', error);
      throw error;
    }
  }

  /**
   * Get agent metadata
   */
  async getAgentMetadata(): Promise<any> {
    try {
      const response = await OpenHands.getAgentMetadata();
      return response;
    } catch (error) {
      console.error('Error fetching agent metadata:', error);
      throw error;
    }
  }

  /**
   * Map API response to frontend types
   */
  private mapApiResponseToFrontend(response: GetMultiAgentConfigResponse): MultiAgentConfig {
    return {
      configurationMode: response.configuration_mode as 'unified' | 'individual',
      unifiedProvider: response.unified_provider,
      unifiedModel: response.unified_model,
      unifiedApiKey: response.unified_api_key,
      unifiedBaseUrl: response.unified_base_url,
      agentConfigs: Object.entries(response.agent_configs).reduce((acc, [agent, config]) => {
        acc[agent] = {
          agentName: config.agent_name,
          provider: config.provider,
          model: config.model,
          apiKey: config.api_key,
          baseUrl: config.base_url,
          useDefault: config.use_default
        };
        return acc;
      }, {} as Record<string, any>),
      providerApiKeys: response.provider_api_keys
    };
  }

  /**
   * Map frontend types to API payload
   */
  private mapFrontendToApiPayload(config: Partial<MultiAgentConfig>): PostMultiAgentConfig {
    const payload: PostMultiAgentConfig = {};
    
    if (config.configurationMode !== undefined) {
      payload.configuration_mode = config.configurationMode;
    }
    
    if (config.unifiedProvider !== undefined) {
      payload.unified_provider = config.unifiedProvider;
    }
    
    if (config.unifiedModel !== undefined) {
      payload.unified_model = config.unifiedModel;
    }
    
    if (config.unifiedApiKey !== undefined) {
      payload.unified_api_key = config.unifiedApiKey;
    }
    
    if (config.unifiedBaseUrl !== undefined) {
      payload.unified_base_url = config.unifiedBaseUrl;
    }
    
    if (config.agentConfigs) {
      payload.agent_configs = Object.entries(config.agentConfigs).reduce((acc, [agent, agentConfig]) => {
        acc[agent] = {
          agent_name: agentConfig.agentName,
          provider: agentConfig.provider,
          model: agentConfig.model,
          api_key: agentConfig.apiKey,
          base_url: agentConfig.baseUrl,
          use_default: agentConfig.useDefault
        };
        return acc;
      }, {} as Record<string, any>);
    }
    
    if (config.providerApiKeys) {
      payload.provider_api_keys = config.providerApiKeys;
    }
    
    return payload;
  }
}

export const agentConfigService = new AgentConfigService();
'''
## frontend\src\routes\model-config.tsx:-
'''
// Path: frontend/src/routes/model-config.tsx
// New route file for model configuration page

import React from 'react';
import { useAgentConfig, useUpdateAgentConfig } from '#/hooks/query/use-agent-config';
import { LoadingSpinner } from '#/components/shared/loading-spinner';
import { ModelConfiguration } from '#/components/features/agent-config/model-configuration';
import { useAuth } from '#/context/auth-context';

function ModelConfigRoute() {
  const { user } = useAuth();
  const { data: config, isLoading, error } = useAgentConfig();
  const { mutate: updateConfig, isPending } = useUpdateAgentConfig();

  // Check authentication
  if (!user) {
    return (
      <div className="flex justify-center items-center py-12">
        <p className="text-gray-400">Please log in to configure agent models</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Error loading agent configuration</p>
        <p className="text-gray-400 text-sm mt-2">{error.message}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <ModelConfiguration 
      config={config}
      onSave={updateConfig}
      isSaving={isPending}
    />
  );
}

export default ModelConfigRoute;
'''
## frontend\src\routes\account-settings.tsx:-
'''
/* eslint-disable object-shorthand */
/* eslint-disable react/jsx-curly-brace-presence */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-nested-ternary */
/* eslint-disable prettier/prettier */
/* FILE STATUS: UPDATED
 * Path: frontend/src/routes/account-settings.tsx
 * Action: REPLACE
 * Changes: [Replaced LLM Configuration with Multi-Agent Configuration Link]
 */
import React from "react";
import { Link } from "react-router-dom";
import posthog from "posthog-js";
import axios, { AxiosError } from 'axios';
import { BrandButton } from "#/components/features/settings/brand-button";
import { SettingsDropdownInput } from "#/components/features/settings/settings-dropdown-input";
import { SettingsSwitch } from "#/components/features/settings/settings-switch";
import { LoadingSpinner } from "#/components/shared/loading-spinner";
import { ModalBackdrop } from "#/components/shared/modals/modal-backdrop";
import { useSaveSettings } from "#/hooks/mutation/use-save-settings";
import { useConfig } from "#/hooks/query/use-config";
import { useSettings } from "#/hooks/query/use-settings";
import { useAuth } from "#/context/auth-context";
import { AvailableLanguages } from "#/i18n";
import { DEFAULT_SETTINGS, Settings } from "#/services/settings";
import { handleCaptureConsent } from "#/utils/handle-capture-consent";
import { retrieveAxiosErrorMessage } from "#/utils/retrieve-axios-error-message";
import {
  displayErrorToast,
  displaySuccessToast,
} from "#/utils/custom-toast-handlers";
import { PostSettings } from "#/types/settings";

// Helper to check if an error is an AxiosError
function isAxiosError(error: unknown): error is AxiosError {
    return axios.isAxiosError(error);
}

// Settings Card Component
const SettingsCard = ({ icon: Icon, title, description, children, className = "" }: {
  icon?: React.ComponentType<any>;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={`bg-base-secondary border border-tertiary rounded-xl p-6 hover:border-tertiary-light transition-all duration-200 ${className}`}>
    <div className="flex items-start gap-4">
      {Icon && (
        <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      )}
      <div className="flex-1 space-y-4">
        <div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
          {description && <p className="text-sm text-tertiary-alt mt-1">{description}</p>}
        </div>
        {children}
      </div>
    </div>
  </div>
);

// Status Badge Component
const StatusBadge = ({ status, text }: { status: 'connected' | 'active' | 'set' | 'info'; text: string }) => {
  const colors = {
    connected: 'bg-success/20 text-success border-success/30',
    active: 'bg-primary/20 text-primary border-primary/30',
    set: 'bg-success/20 text-success border-success/30',
    info: 'bg-blue-500/20 text-blue-400 border-blue-500/30'
  };
  
  return (
    <span className={`px-3 py-1 text-xs font-medium rounded-full border ${colors[status]}`}>
      {text}
    </span>
  );
};

// Arrow Icon Component (simple SVG)
const ArrowRightIcon = ({ className }: { className?: string }) => (
  <svg className={className} width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
  </svg>
);

function AccountSettings() {
  const {
    data: settings,
    isFetching: isFetchingSettings,
    isFetched,
    isSuccess: isSuccessfulSettings,
    isLoading: isLoadingSettings,
    isDefault: isUsingDefaultSettings,
  } = useSettings();
  const { data: config } = useConfig();
  const { mutate: saveSettings, isPending: isSavingSettings } = useSaveSettings();
  const { user, signOut } = useAuth();

  const isFetching = isLoadingSettings || isFetchingSettings;
  const isSaas = config?.APP_MODE === "saas";
  const shouldHandleSpecialSaasCase = config?.FEATURE_FLAGS.HIDE_LLM_SETTINGS && isSaas;
  const currentSettings: Settings = settings;

  const isAnalyticsEnabled = currentSettings.USER_CONSENTS_TO_ANALYTICS;

  const [resetSettingsModalIsOpen, setResetSettingsModalIsOpen] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const onSubmit = (formData: FormData) => {
      const languageLabel = formData.get("language-input")?.toString();
      const languageValue = AvailableLanguages.find(({ label }) => label === languageLabel)?.value;
      const userConsentsToAnalytics = formData.get("enable-analytics-switch")?.toString() === "on";
      const enableSoundNotifications = formData.get("enable-sound-notifications-switch")?.toString() === "on";

      const settingsToUpdate: Partial<PostSettings> = {
          LANGUAGE: languageValue,
          USER_CONSENTS_TO_ANALYTICS: userConsentsToAnalytics,
          ENABLE_SOUND_NOTIFICATIONS: enableSoundNotifications,
      };

      saveSettings(settingsToUpdate, {
          onSuccess: () => {
              handleCaptureConsent(userConsentsToAnalytics);
              displaySuccessToast("Settings saved");
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to save settings");
          },
      });
  };

  const handleReset = () => {
      const resetPayload: Partial<PostSettings> = {
          LANGUAGE: DEFAULT_SETTINGS.LANGUAGE,
          ENABLE_SOUND_NOTIFICATIONS: DEFAULT_SETTINGS.ENABLE_SOUND_NOTIFICATIONS,
          // Note: LLM settings are now handled in the multi-agent configuration page
      };

      saveSettings(resetPayload, {
          onSuccess: () => {
              displaySuccessToast("Settings reset to defaults");
              setResetSettingsModalIsOpen(false);
              if (formRef.current) formRef.current.reset();
          },
          onError: (error) => {
              const message = isAxiosError(error)
                  ? retrieveAxiosErrorMessage(error)
                  : (error instanceof Error ? error.message : "An unknown error occurred");
              displayErrorToast(message || "Failed to reset settings");
          },
      });
  };

  const handleLogout = async () => {
      try { 
          await signOut(); 
          posthog.reset(); 
      }
      catch (error) {
         console.error("Logout failed:", error); 
         displayErrorToast("Logout failed. Please try again.");
      }
  };

  if (isFetching) {
      return (
        <div className="flex justify-center items-center py-12">
          <LoadingSpinner size="large" />
        </div>
      );
  }

  return (
      <>
          <form
              key={JSON.stringify(currentSettings)}
              data-testid="account-settings-form"
              ref={formRef}
              onSubmit={(e) => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); }}
              className="space-y-6"
          >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* === Multi-Agent Model Configuration Link Card === */}
                  {!shouldHandleSpecialSaasCase && (
                      <SettingsCard
                          title="AI Model Configuration"
                          description="Configure AI models for your agents"
                          className="lg:col-span-2"
                      >
                          <Link to="/settings/model-config">
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary hover:border-primary transition-all duration-200 group cursor-pointer">
                                  <div className="flex items-center justify-between">
                                      <div className="space-y-3">
                                          <div className="flex items-center gap-3">
                                              <StatusBadge status="info" text="4 Agents" />
                                              <StatusBadge status="active" text="Unified Mode" />
                                              {currentSettings.LLM_API_KEY === "**********" && (
                                                  <StatusBadge status="set" text="API Key Configured" />
                                              )}
                                          </div>
                                          <div>
                                              <p className="text-sm text-white font-medium mb-1">
                                                  Multi-Agent Model Configuration
                                              </p>
                                              <p className="text-sm text-gray-400">
                                                  Configure individual models for each agent or use a unified configuration for all agents. 
                                                  Optimize performance and costs by matching models to agent capabilities.
                                              </p>
                                          </div>
                                      </div>
                                      <ArrowRightIcon className="w-5 h-5 text-gray-400 group-hover:text-primary transition-colors flex-shrink-0" />
                                  </div>
                              </div>
                          </Link>
                          
                          <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                              <p className="text-xs text-blue-400 flex items-start gap-2">
                                  <span className="flex-shrink-0">💡</span>
                                  <span>
                                      Choose between unified configuration (one model for all agents) or individual configuration 
                                      (specific model per agent). Manage API keys and optimize costs based on your needs.
                                  </span>
                              </p>
                          </div>
                      </SettingsCard>
                  )}

                  {/* === Account & Connections Card === */}
                  <SettingsCard
                      title="Account & Connections"
                      description="Manage your account and connected services"
                  >
                      <div className="space-y-4">
                          {isSaas && config?.APP_SLUG && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">GitHub Integration</span>
                                      <StatusBadge status="connected" text="Available" />
                                  </div>
                                  <Link to={`https://github.com/apps/${config.APP_SLUG}/installations/new`} target="_blank" rel="noreferrer noopener">
                                      <BrandButton type="button" variant="secondary" className="w-full">
                                          Configure GitHub App Repositories
                                      </BrandButton>
                                  </Link>
                              </div>
                          )}

                          {user?.identities && user.identities.length > 0 && (
                              <div className="p-4 bg-tertiary/30 rounded-lg border border-tertiary">
                                  <div className="flex items-center justify-between mb-3">
                                      <span className="text-sm font-medium text-gray-200">Connected Accounts</span>
                                      <StatusBadge status="active" text="Active" />
                                  </div>
                                  <div className="space-y-1">
                                      {user.identities.map((id) => (
                                          <div key={id.provider} className="text-sm text-gray-300 capitalize">
                                              {id.provider} (as {id.identity_data?.user_name || id.identity_data?.email || '...'})
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          )}

                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={handleLogout} 
                              className="w-full hover:bg-red-600/20 hover:border-red-600 hover:text-red-500 border-neutral-600"
                          >
                              Logout
                          </BrandButton>
                      </div>
                  </SettingsCard>

                  {/* === Preferences Card === */}
                  <SettingsCard
                      title="Preferences"
                      description="Customize your workspace experience"
                  >
                      <div className="space-y-4">
                          <div className="w-full max-w-md">
                              <SettingsDropdownInput
                                  testId="language-input"
                                  key={`language-${currentSettings.LANGUAGE}`}
                                  name="language-input" 
                                  label="Language"
                                  items={AvailableLanguages.map(l => ({ key: l.value, label: l.label }))}
                                  defaultSelectedKey={currentSettings.LANGUAGE}
                                  isClearable={false}
                              />
                          </div>

                          <div className="space-y-3">
                              <SettingsSwitch
                                  testId="enable-analytics-switch"
                                  key={`analytics-${isAnalyticsEnabled}`}
                                  name="enable-analytics-switch"
                                  defaultIsToggled={isAnalyticsEnabled ?? false}
                              > 
                                  Enable analytics 
                              </SettingsSwitch>
                              <SettingsSwitch
                                  testId="enable-sound-notifications-switch"
                                  key={`sound-${currentSettings.ENABLE_SOUND_NOTIFICATIONS}`}
                                  name="enable-sound-notifications-switch"
                                  defaultIsToggled={!!currentSettings.ENABLE_SOUND_NOTIFICATIONS}
                              > 
                                  Enable sound notifications 
                              </SettingsSwitch>
                          </div>
                      </div>
                  </SettingsCard>
              </div>

              {/* === Action Bar === */}
              <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
                  <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                          <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                          <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
                      </div>
                      <div className="flex items-center gap-3">
                          <BrandButton 
                              type="button" 
                              variant="secondary" 
                              onClick={() => setResetSettingsModalIsOpen(true)}
                              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
                          >
                              Reset to defaults
                          </BrandButton>
                          <BrandButton 
                              type="submit" 
                              variant="primary" 
                              isDisabled={isSavingSettings}
                          >
                              {isSavingSettings ? "Saving..." : "Save Changes"}
                          </BrandButton>
                      </div>
                  </div>
              </div>
          </form>

          {/* === Reset Confirmation Modal === */}
          {resetSettingsModalIsOpen && (
              <ModalBackdrop onClose={() => setResetSettingsModalIsOpen(false)}>
                  <div data-testid="reset-modal" onClick={(e) => e.stopPropagation()} className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"> 
                      <p className="text-lg font-semibold">Reset Settings?</p> 
                      <p className="text-sm text-tertiary-alt">Are you sure you want to reset all settings to their default values?</p> 
                      <div className="w-full flex gap-3 mt-4"> 
                          <BrandButton type="button" variant="secondary" className="grow" onClick={() => setResetSettingsModalIsOpen(false)}>Cancel</BrandButton> 
                          <BrandButton type="button" variant="primary" className="grow" onClick={handleReset}>Reset</BrandButton> 
                      </div> 
                  </div>
              </ModalBackdrop>
          )}
      </>
  );
}

export default AccountSettings;
'''
## frontend\src\components\features\agent-config\model-configuration.tsx:-
'''
// Path: frontend/src/components/features/agent-config/model-configuration.tsx
// Model Configuration Component

import React, { useState, useEffect } from 'react';
import { 
  MultiAgentConfig, 
  AGENT_METADATA, 
  MODELS_BY_PROVIDER,
  calculateModelStats,
  AgentName,
  AVAILABLE_AGENTS
} from '#/types/agent-config';
import { BrandButton } from '#/components/features/settings/brand-button';
import { ModalBackdrop } from '#/components/shared/modals/modal-backdrop';

interface ModelConfigurationProps {
  config?: MultiAgentConfig;
  onSave: (config: Partial<MultiAgentConfig>) => void;
  isSaving: boolean;
}

export const ModelConfiguration: React.FC<ModelConfigurationProps> = ({ 
  config: initialConfig, 
  onSave, 
  isSaving 
}) => {
  const [configMode, setConfigMode] = useState<'unified' | 'individual'>(
    initialConfig?.configurationMode || 'unified'
  );
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(
    initialConfig?.unifiedProvider || 'anthropic'
  );
  const [selectedModel, setSelectedModel] = useState(
    initialConfig?.unifiedModel || 'claude-3-5-sonnet-20241022'
  );
  const [apiKeys, setApiKeys] = useState(
    initialConfig?.providerApiKeys || {
      anthropic: '',
      openai: '',
      google: ''
    }
  );
  const [agentConfigs, setAgentConfigs] = useState<Record<string, any>>({});
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Initialize agent configs from props
  useEffect(() => {
    if (initialConfig?.agentConfigs) {
      setAgentConfigs(initialConfig.agentConfigs);
    } else {
      // Initialize with defaults
      const defaultConfigs: Record<string, any> = {};
      AVAILABLE_AGENTS.forEach(agent => {
        defaultConfigs[agent] = {
          useDefault: true,
          provider: 'anthropic',
          model: AGENT_METADATA[agent as AgentName].recommendedModel
        };
      });
      setAgentConfigs(defaultConfigs);
    }
  }, [initialConfig]);

  // Calculate statistics
  const stats = calculateModelStats({
    configurationMode: configMode,
    unifiedProvider: selectedProvider,
    unifiedModel: selectedModel,
    unifiedApiKey: null,
    unifiedBaseUrl: null,
    agentConfigs,
    providerApiKeys: apiKeys
  });

  const handleToggleAgentDefault = (agent: string) => {
    setAgentConfigs(prev => ({
      ...prev,
      [agent]: {
        ...prev[agent],
        useDefault: !prev[agent]?.useDefault
      }
    }));
  };

  const handleAgentConfigChange = (agent: string, field: string, value: any) => {
    setAgentConfigs(prev => ({
      ...prev,
      [agent]: {
        ...prev[agent],
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    const configToSave: Partial<MultiAgentConfig> = {
      configurationMode: configMode,
      unifiedProvider: selectedProvider,
      unifiedModel: selectedModel,
      unifiedApiKey: apiKeys[selectedProvider] || null,
      agentConfigs,
      providerApiKeys: apiKeys
    };
    onSave(configToSave);
  };

  const handleReset = () => {
    setConfigMode('unified');
    setSelectedProvider('anthropic');
    setSelectedModel('claude-3-5-sonnet-20241022');
    setApiKeys({ anthropic: '', openai: '', google: '' });
    
    // Reset agent configs
    const resetConfigs: Record<string, any> = {};
    AVAILABLE_AGENTS.forEach(agent => {
      resetConfigs[agent] = {
        useDefault: true,
        provider: 'anthropic',
        model: AGENT_METADATA[agent as AgentName].recommendedModel
      };
    });
    setAgentConfigs(resetConfigs);
    setResetModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Main Card */}
      <div className="bg-base-secondary border border-tertiary rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Model Configuration</h2>
          <p className="text-gray-400 text-sm">Choose how to configure AI models for your agents</p>
        </div>

        {/* Mode Selector */}
        <div className="flex gap-2 p-1 bg-neutral-800 rounded-lg mb-6">
          <button
            onClick={() => setConfigMode('unified')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === 'unified'
                ? 'bg-primary text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🎯 Unified Configuration
          </button>
          <button
            onClick={() => setConfigMode('individual')}
            className={`flex-1 px-4 py-2 rounded-md font-medium transition-all ${
              configMode === 'individual'
                ? 'bg-primary text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            🔧 Individual Configuration
          </button>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-4 gap-4 p-4 bg-neutral-900 rounded-lg mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">4</div>
            <div className="text-xs text-gray-400">Total Agents</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.modelsUsed}</div>
            <div className="text-xs text-gray-400">Models Used</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.estimatedCost}</div>
            <div className="text-xs text-gray-400">Est. Cost/1K tokens</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{stats.apiKeysRequired}</div>
            <div className="text-xs text-gray-400">API Keys Required</div>
          </div>
        </div>

        {/* Configuration Content */}
        {configMode === 'unified' ? (
          <div>
            {/* Info Box */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                All agents will use the same model. Simple setup, perfect for getting started or when all agents need similar capabilities.
              </p>
            </div>

            {/* Global Settings */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-6">Global Model Settings</h3>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">LLM Provider</label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                  >
                    <option value="anthropic">Anthropic</option>
                    <option value="openai">OpenAI</option>
                    <option value="google">Google</option>
                  </select>
                </div>
                
                <div className="relative">
                  <label className="block text-sm text-gray-300 mb-2">Model</label>
                  <button
                    onClick={() => setShowModelDropdown(!showModelDropdown)}
                    className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-left flex justify-between items-center text-white"
                  >
                    <span>{selectedModel}</span>
                    <span>▼</span>
                  </button>
                  
                                        {showModelDropdown && (
                    <div className="absolute top-full mt-1 w-full bg-base-primary border border-tertiary rounded-lg shadow-lg z-10 p-2">
                      {MODELS_BY_PROVIDER[selectedProvider as keyof typeof MODELS_BY_PROVIDER].map(model => (
                        <div key={model.id}>
                          <button
                            onClick={() => {
                              setSelectedModel(model.id);
                              setShowModelDropdown(false);
                            }}
                            className={`w-full px-3 py-2 text-left rounded hover:bg-neutral-700 flex justify-between items-center text-white ${
                              selectedModel === model.id ? 'bg-primary/20' : ''
                            }`}
                          >
                            <span>{model.name}</span>
                            {model.recommended === true && (
                              <span className="text-xs px-2 py-0.5 bg-success/20 text-success rounded">
                                Recommended
                              </span>
                            )}
                          </button>
                          {model.info && (
                            <p className="text-xs text-gray-500 px-3 pb-2">{model.info}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-300 mb-2">
                  API Key for {selectedProvider.charAt(0).toUpperCase() + selectedProvider.slice(1)}
                </label>
                <input
                  type="password"
                  value={apiKeys[selectedProvider] || ''}
                  onChange={(e) => setApiKeys(prev => ({ ...prev, [selectedProvider]: e.target.value }))}
                  placeholder="Enter your API key"
                  className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-white"
                />
                {apiKeys[selectedProvider] && (
                  <p className="text-xs text-success mt-2">✓ API key is configured</p>
                )}
              </div>
            </div>

            {/* Agent Overview */}
            <h3 className="text-lg font-semibold mb-4">Agent Overview</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agent) => {
                const meta = AGENT_METADATA[agent as AgentName];
                return (
                  <div key={agent} className="bg-neutral-900 border border-tertiary rounded-lg p-4 hover:border-primary transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && (
                              <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                      <span className="text-xs px-2 py-1 bg-success/20 text-success rounded border border-success/30">
                        Active
                      </span>
                    </div>
                    <div className="flex items-center gap-2 opacity-50">
                      <div className="w-10 h-5 bg-neutral-700 rounded-full relative">
                        <div className="w-4 h-4 bg-gray-500 rounded-full absolute top-0.5 left-0.5" />
                      </div>
                      <span className="text-xs text-gray-500">Override Settings</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div>
            {/* Info Box */}
            <div className="flex gap-3 p-3 bg-primary/10 border border-primary/20 rounded-lg mb-6">
              <span className="text-primary">ℹ️</span>
              <p className="text-sm text-primary-light">
                Configure a specific model for each agent based on their specialized role. Optimize performance and costs by matching models to agent capabilities.
              </p>
            </div>

            {/* API Keys Management */}
            <div className="bg-neutral-900 p-6 rounded-lg mb-6">
              <h3 className="text-lg font-semibold mb-4 text-white">🔑 API Keys Management</h3>
              <div className="grid grid-cols-3 gap-4">
                                      {Object.entries(apiKeys).map(([provider, key]) => (
                  <div key={provider}>
                    <div className="flex justify-between items-center mb-2">
                      <label className="text-sm text-gray-300">
                        {provider.charAt(0).toUpperCase() + provider.slice(1)} API Key
                      </label>
                      <span className={`text-xs px-2 py-0.5 rounded ${
                        key ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'
                      }`}>
                        {key ? 'Configured' : 'Not Set'}
                      </span>
                    </div>
                    <input
                      type="password"
                      value={key || ''}
                      onChange={(e) => setApiKeys(prev => ({ ...prev, [provider]: e.target.value }))}
                      placeholder={`Enter ${provider} API key`}
                      className="w-full px-3 py-2 bg-base-primary border border-tertiary rounded-lg focus:border-primary focus:outline-none text-sm text-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Individual Agent Configuration */}
            <h3 className="text-lg font-semibold mb-4 text-white">Individual Agent Configuration</h3>
            <div className="grid grid-cols-2 gap-4">
              {AVAILABLE_AGENTS.map((agent) => {
                const meta = AGENT_METADATA[agent as AgentName];
                const agentConfig = agentConfigs[agent] || {};
                const agentProvider = agentConfig.provider || 'anthropic';
                const agentModel = agentConfig.model || meta.recommendedModel;
                return (
                  <div key={agent} className="bg-neutral-900 border border-tertiary rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 bg-gradient-to-br ${meta.colorGradient} rounded-lg flex items-center justify-center font-bold text-white`}>
                          {meta.iconLetter}
                        </div>
                        <div>
                          <div className="font-semibold flex items-center gap-2 text-white">
                            {agent}
                            {meta.isMain && (
                              <span className="text-xs px-2 py-0.5 bg-yellow-600/20 text-yellow-400 rounded">MAIN</span>
                            )}
                          </div>
                          <div className="text-xs text-gray-400">{meta.role}</div>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleAgentDefault(agent)}
                      className="flex items-center gap-2 mb-4"
                    >
                      <div className={`w-10 h-5 rounded-full relative transition-colors ${
                        agentConfig.useDefault ? 'bg-primary' : 'bg-neutral-700'
                      }`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                          agentConfig.useDefault ? 'translate-x-5' : 'translate-x-0.5'
                        }`} />
                      </div>
                      <span className="text-sm text-gray-300">Use default model</span>
                    </button>
                    
                    <div className={agentConfig.useDefault ? 'opacity-50 pointer-events-none' : ''}>
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Provider</label>
                          <select
                            value={agentProvider}
                            onChange={(e) => handleAgentConfigChange(agent, 'provider', e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            <option value="anthropic">Anthropic</option>
                            <option value="openai">OpenAI</option>
                            <option value="google">Google</option>
                            
                          </select>
                        </div>
                        
                        <div>
                          <label className="block text-xs text-gray-400 mb-1">Model</label>
                          <select
                            value={agentModel}
                            onChange={(e) => handleAgentConfigChange(agent, 'model', e.target.value)}
                            disabled={agentConfig.useDefault}
                            className="w-full px-2 py-1.5 bg-base-primary border border-tertiary rounded text-sm focus:border-primary focus:outline-none text-white"
                          >
                            {MODELS_BY_PROVIDER[agentProvider as keyof typeof MODELS_BY_PROVIDER].map(model => (
                              <option key={model.id} value={model.id}>{model.name}</option>
                            ))}
                          </select>
                          <p className="text-xs text-success mt-1">
                            Recommended: {meta.recommendedModel.split('-').slice(0, 3).join('-')}
                          </p>
                        </div>
                        
                        <p className="text-xs text-success">
                          ✓ Using {agentProvider.charAt(0).toUpperCase() + agentProvider.slice(1)} API key
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="bg-base-secondary/50 backdrop-blur-sm border border-tertiary rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse" />
            <span className="text-sm text-tertiary-alt">Changes will be saved when you click Save</span>
          </div>
          <div className="flex gap-3">
            <BrandButton
              type="button"
              variant="secondary"
              onClick={() => setResetModalOpen(true)}
              className="border-neutral-600 hover:border-red-600 hover:text-red-500"
            >
              Reset to Defaults
            </BrandButton>
            <BrandButton
              type="button"
              variant="primary"
              onClick={handleSave}
              isDisabled={isSaving}
            >
              {isSaving ? 'Saving...' : 'Save Configuration'}
            </BrandButton>
          </div>
        </div>
      </div>

      {/* Reset Modal */}
      {resetModalOpen && (
        <ModalBackdrop onClose={() => setResetModalOpen(false)}>
          <div 
            onClick={(e) => e.stopPropagation()} 
            className="bg-base-secondary p-6 rounded-xl flex flex-col gap-4 border border-tertiary max-w-sm text-white"
          >
            <p className="text-lg font-semibold">Reset Configuration?</p>
            <p className="text-sm text-tertiary-alt">
              Are you sure you want to reset all agent configurations to their default values?
            </p>
            <div className="w-full flex gap-3 mt-4">
              <BrandButton 
                type="button" 
                variant="secondary" 
                className="grow" 
                onClick={() => setResetModalOpen(false)}
              >
                Cancel
              </BrandButton>
              <BrandButton 
                type="button" 
                variant="primary" 
                className="grow" 
                onClick={handleReset}
              >
                Reset
              </BrandButton>
            </div>
          </div>
        </ModalBackdrop>
      )}
    </div>
  );
};
'''
## frontend\src\routes\settings.tsx:-
'''
// Path: frontend/src/routes/settings.tsx
// Updated settings page with model configuration tab

import { NavLink, Outlet } from "react-router";
import SettingsIcon from "#/icons/settings.svg?react";
import { cn } from "#/utils/utils";
import { useConfig } from "#/hooks/query/use-config";

function SettingsScreen() {
  const { data: config } = useConfig();
  const isSaas = config?.APP_MODE === "saas";
  const billingIsEnabled = config?.FEATURE_FLAGS.ENABLE_BILLING;

  // Define navigation tabs
  const navTabs = [
    { to: "/settings", text: "Account Settings", end: true },
    { to: "/settings/model-config", text: "Model Configuration", end: false },
  ];

  // Add billing tab if enabled
  if (isSaas && billingIsEnabled) {
    navTabs.push({ to: "/settings/billing", text: "Credits & Billing", end: false });
  }

  return (
    <main
      data-testid="settings-screen"
      className="bg-background min-h-screen"
    >
      {/* Header */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
              <SettingsIcon className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Settings</h1>
              <p className="text-gray-400">Customize your workspace and preferences</p>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          data-testid="settings-navbar"
          className="flex items-center gap-1 mb-8 bg-neutral-800 rounded-xl p-1 max-w-fit"
        >
          {navTabs.map(({ to, text, end }) => (
            <NavLink
              end={end}
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  isActive 
                    ? "bg-white text-black shadow-sm" 
                    : "text-gray-400 hover:text-white hover:bg-neutral-700/50"
                )
              }
            >
              {text}
            </NavLink>
          ))}
        </nav>

        {/* Content */}
        <div className="w-full">
          <Outlet />
        </div>
      </div>
    </main>
  );
}

export default SettingsScreen;
'''
## frontend\src\hooks\query\use-agent-config.ts:-
'''
// Path: frontend/src/hooks/query/use-agent-config.ts
// React Query hooks for agent configuration

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { agentConfigService } from '#/services/agent-config';
import { MultiAgentConfig } from '#/types/agent-config';
import { displaySuccessToast, displayErrorToast } from '#/utils/custom-toast-handlers';

/**
 * Hook to fetch agent configuration
 */
export const useAgentConfig = () => {
  return useQuery<MultiAgentConfig, Error>({
    queryKey: ['agent-config'],
    queryFn: () => agentConfigService.getAgentConfig(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 15, // 15 minutes
    retry: 2,
  });
};

/**
 * Hook to update agent configuration
 */
export const useUpdateAgentConfig = () => {
  const queryClient = useQueryClient();
  
  return useMutation<void, Error, Partial<MultiAgentConfig>>({
    mutationFn: (config) => agentConfigService.updateAgentConfig(config),
    onSuccess: () => {
      // Invalidate and refetch agent config
      queryClient.invalidateQueries({ queryKey: ['agent-config'] });
      // Also invalidate settings query as they're related
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      displaySuccessToast('Agent configuration saved successfully');
    },
    onError: (error) => {
      console.error('Error updating agent configuration:', error);
      displayErrorToast('Failed to save agent configuration');
    },
  });
};

/**
 * Hook to fetch agent metadata
 */
export const useAgentMetadata = () => {
  return useQuery({
    queryKey: ['agent-metadata'],
    queryFn: () => agentConfigService.getAgentMetadata(),
    staleTime: 1000 * 60 * 60, // 1 hour (metadata doesn't change often)
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });
};

'''
## openhands\server\app.py:-
'''
# /* FILE STATUS: COMPLETE
#  * Path: openhands/server/app.py
#  * Action: REPLACE
#  * Changes: [Added billing router import and include, Added prompt enhancement router]
#  */

import warnings
from contextlib import asynccontextmanager

from openhands.server import shared

with warnings.catch_warnings():
    warnings.simplefilter('ignore')

from fastapi import FastAPI

import openhands.agenthub  # noqa F401 (registers agents)
from openhands import __version__

# Import individual routers
from openhands.server.routes.conversation import app as conversation_api_router
from openhands.server.routes.feedback import app as feedback_api_router
from openhands.server.routes.files import app as files_api_router
from openhands.server.routes.github import app as github_api_router
from openhands.server.routes.manage_conversations import app as manage_conversation_api_router
from openhands.server.routes.public import app as public_api_router
from openhands.server.routes.security import app as security_api_router
from openhands.server.routes.settings import app as settings_router
from openhands.server.routes.trajectory import app as trajectory_router
from openhands.server.routes.billing import app as billing_api_router
from openhands.server.routes.enhance_prompt import app as enhance_prompt_api_router
from openhands.server.routes import agent_config as agent_config_routes


from openhands.server.shared import conversation_manager # Assuming conversation_manager needs lifespan

# Lifespan manager (no changes needed here assuming conversation_manager is correct)
@asynccontextmanager
async def _lifespan(app: FastAPI):
    # Use getattr to safely access __aenter__ if conversation_manager exists
    cm = getattr(shared, 'conversation_manager', None)
    if cm and hasattr(cm, '__aenter__'):
         async with cm: # Use async with if available
             yield
    else:
        yield # Proceed without manager context if not applicable

# Create FastAPI app instance
app = FastAPI(
    title='OpenHands',
    description='OpenHands: Code Less, Make More',
    version=__version__,
    lifespan=_lifespan,
)

# Health check endpoint
@app.get('/health')
async def health():
    return {'status': 'OK'} # Return JSON for health checks usually

# Include all the necessary routers
app.include_router(public_api_router)
app.include_router(files_api_router)
app.include_router(security_api_router)
app.include_router(feedback_api_router)
app.include_router(conversation_api_router)
app.include_router(manage_conversation_api_router)
app.include_router(settings_router)
app.include_router(github_api_router)
app.include_router(trajectory_router)
app.include_router(billing_api_router)
app.include_router(enhance_prompt_api_router)
app.include_router(agent_config_routes.app)

'''

## frontend\src\api\open-hands.ts:-
'''
/* FILE STATUS: UPDATED
 * Path: frontend/src/api/open-hands.ts
 * Action: ADD AGENT CONFIGURATION METHODS
 * Changes: [Added agent configuration API methods]
 */
import {
  SaveFileSuccessResponse,
  FileUploadSuccessResponse,
  Feedback,
  FeedbackResponse,
  ErrorResponse,
  GetConfigResponse,
  GetVSCodeUrlResponse,
  Conversation,
  ResultSet,
  GetTrajectoryResponse,
  GitHubRepository,
  SuggestedTask,
} from "./open-hands.types";
import { openHands } from "./open-hands-axios";
import { ApiSettings, PostApiSettings } from "#/types/settings";
import { 
  GetMultiAgentConfigResponse, 
  PostMultiAgentConfig 
} from "#/types/agent-config";

class OpenHands {
  // === Options ===
  static async getModels(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/models");
    return data;
  }

  static async getAgents(): Promise<string[]> {
    const { data } = await openHands.get<string[]>("/api/options/agents");
    return data;
  }

  static async getSecurityAnalyzers(): Promise<string[]> {
    const { data } = await openHands.get<string[]>(
      "/api/options/security-analyzers",
    );
    return data;
  }

  static async getConfig(): Promise<GetConfigResponse> {
    const { data } = await openHands.get<GetConfigResponse>(
      "/api/options/config",
    );
    return data;
  }

  // === Conversation Files ===
  static async getFiles(
    conversationId: string,
    path?: string,
  ): Promise<string[]> {
    const url = `/api/conversations/${conversationId}/list-files`;
    const { data } = await openHands.get<string[]>(url, { params: { path } });
    return data;
  }

  static async getFile(conversationId: string, path: string): Promise<string> {
    const url = `/api/conversations/${conversationId}/select-file`;
    const { data } = await openHands.get<{ code: string }>(url, {
      params: { file: path },
    });
    return data.code;
  }

  static async saveFile(
    conversationId: string,
    path: string,
    content: string,
  ): Promise<SaveFileSuccessResponse> {
    const url = `/api/conversations/${conversationId}/save-file`;
    const { data } = await openHands.post<
      SaveFileSuccessResponse | ErrorResponse
    >(url, { filePath: path, content });
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  static async uploadFiles(
    conversationId: string,
    files: File[],
  ): Promise<FileUploadSuccessResponse> {
    const url = `/api/conversations/${conversationId}/upload-files`;
    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    const { data } = await openHands.post<
      FileUploadSuccessResponse | ErrorResponse
    >(url, formData);
    if ("error" in data) throw new Error(data.error);
    return data;
  }

  // === Feedback ===
  static async submitFeedback(
    conversationId: string,
    feedback: Feedback,
  ): Promise<FeedbackResponse> {
    const url = `/api/conversations/${conversationId}/submit-feedback`;
    const { data } = await openHands.post<FeedbackResponse>(url, feedback);
    return data;
  }

  // === Workspace / Runtime ===
  static async getWorkspaceZip(conversationId: string): Promise<Blob> {
    const url = `/api/conversations/${conversationId}/zip-directory`;
    const response = await openHands.get(url, { responseType: "blob" });
    return response.data;
  }

  static async getVSCodeUrl(
    conversationId: string,
  ): Promise<GetVSCodeUrlResponse> {
    const { data } = await openHands.get<GetVSCodeUrlResponse>(
      `/api/conversations/${conversationId}/vscode-url`,
    );
    return data;
  }

  static async getRuntimeId(
    conversationId: string,
  ): Promise<{ runtime_id: string }> {
    const { data } = await openHands.get<{ runtime_id: string }>(
      `/api/conversations/${conversationId}/config`,
    );
    return data;
  }

  static async getTrajectory(
    conversationId: string,
  ): Promise<GetTrajectoryResponse> {
    const { data } = await openHands.get<GetTrajectoryResponse>(
      `/api/conversations/${conversationId}/trajectory`,
    );
    return data;
  }

  // === Conversation Management ===
  static async getUserConversations(): Promise<Conversation[]> {
    const { data } = await openHands.get<ResultSet<Conversation>>(
      "/api/conversations?limit=9",
    );
    return data.results;
  }

  static async deleteUserConversation(conversationId: string): Promise<void> {
    await openHands.delete(`/api/conversations/${conversationId}`);
  }

  static async updateUserConversation(
    conversationId: string,
    conversation: Partial<Omit<Conversation, "conversation_id">>,
  ): Promise<void> {
    await openHands.patch(`/api/conversations/${conversationId}`, conversation);
  }

  static async createConversation(
    selectedRepository?: string,
    initialUserMsg?: string,
    imageUrls?: string[],
    replayJson?: string,
  ): Promise<Conversation> {
    const body = {
      selected_repository: selectedRepository,
      selected_branch: undefined,
      initial_user_msg: initialUserMsg,
      image_urls: imageUrls,
      replay_json: replayJson,
    };
    const { data } = await openHands.post<Conversation>(
      "/api/conversations",
      body,
    );
    return data;
  }

  static async getConversation(
    conversationId: string,
  ): Promise<Conversation | null> {
    const { data } = await openHands.get<Conversation | null>(
      `/api/conversations/${conversationId}`,
    );
    return data;
  }

  // === Settings ===
  static async getSettings(): Promise<ApiSettings> {
    const { data } = await openHands.get<ApiSettings>("/api/settings");
    return data;
  }

  static async saveSettings(
    settings: Partial<PostApiSettings>,
  ): Promise<boolean> {
    const response = await openHands.post("/api/settings", settings);
    return response.status === 200;
  }

  // === Agent Configuration ===
  static async getAgentConfig(): Promise<GetMultiAgentConfigResponse> {
    const { data } =
      await openHands.get<GetMultiAgentConfigResponse>("/api/agent-config");
    return data;
  }

  static async updateAgentConfig(config: PostMultiAgentConfig): Promise<void> {
    await openHands.post("/api/agent-config", config);
  }

  static async getAgentMetadata(): Promise<{
    agents: string[];
    metadata: Record<string, any>;
  }> {
    const { data } = await openHands.get<{
      agents: string[];
      metadata: Record<string, any>;
    }>("/api/agent-metadata");
    return data;
  }

  // === Prompt Enhancement ===
  static async enhancePrompt(message: string): Promise<Response> {
    const response = await fetch("/api/enhance-prompt", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return response;
  }

  // === Billing ===
  static async createCheckoutSession(amount: number): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-checkout-session",
      { amount },
    );
    return data.redirect_url;
  }

  static async createBillingSessionResponse(): Promise<string> {
    const { data } = await openHands.post(
      "/api/billing/create-customer-setup-session",
    );
    return data.redirect_url;
  }

  static async getBalance(): Promise<string> {
    const { data } = await openHands.get<{ credits: string }>(
      "/api/billing/credits",
    );
    return data.credits;
  }

  // === GitHub API ===
  static async getGitHubUserInstallationIds(): Promise<number[]> {
    const response = await openHands.get<number[]>("/api/github/installations");
    return response.data;
  }

  static async searchGitHubRepositories(
    query: string,
    per_page = 5,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/search/repositories",
      {
        params: { query, per_page },
      },
    );
    return response.data;
  }

  static async getGitHubRepositories(
    page = 1,
    per_page = 10,
    sort = "pushed",
    installation_id?: number,
  ): Promise<GitHubRepository[]> {
    const response = await openHands.get<GitHubRepository[]>(
      "/api/github/repositories",
      {
        params: { page, per_page, sort, installation_id },
      },
    );
    return response.data;
  }

  static async getSuggestedGitHubTasks(): Promise<SuggestedTask[]> {
    const response = await openHands.get<SuggestedTask[]>(
      "/api/github/suggested-tasks",
    );
    return response.data;
  }
}

export default OpenHands;
'''