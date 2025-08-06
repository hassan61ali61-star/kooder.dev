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

Second, I want you to start create a plan for what you need to make this design, You have to identify what missing files needed to be adjusted, think in how the settings will be and what needed from my codebase, I'll give you some files and you have to see if you need any other files. After you create the intial plan start to implement the plan or adjust the files.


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