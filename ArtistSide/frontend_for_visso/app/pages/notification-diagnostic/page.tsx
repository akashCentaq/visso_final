'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/app/providers/ToastProvider';

export default function NotificationDiagnosticPage() {
  const { notificationPermission, requestPermission, showToastWithBrowserNotification } = useToast();
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (result: string) => {
    setTestResults(prev => [...prev, result]);
  };

  const runDiagnostics = async () => {
    setIsRunning(true);
    setTestResults([]);

    addResult('🔍 Starting diagnostic tests...');
    await new Promise(resolve => setTimeout(resolve, 500));

    // Test 1: Check browser support
    if (typeof window === 'undefined') {
      addResult('❌ Window object not available (SSR issue)');
    } else {
      addResult('✅ Window object available');
    }

    if ('Notification' in window) {
      addResult('✅ Notification API supported');
    } else {
      addResult('❌ Notification API NOT supported in this browser');
      setIsRunning(false);
      return;
    }

    // Test 2: Check permission
    addResult(`📋 Permission status: ${Notification.permission}`);
    
    if (Notification.permission !== 'granted') {
      addResult('⚠️ Permission not granted - requesting now...');
      await requestPermission();
      await new Promise(resolve => setTimeout(resolve, 1000));
      addResult(`📋 New permission status: ${Notification.permission}`);
    }

    if (Notification.permission !== 'granted') {
      addResult('❌ Cannot proceed - permission denied');
      setIsRunning(false);
      return;
    }

    // Test 3: Create basic notification using native API
    addResult('🧪 Test 1: Creating native notification...');
    try {
      const nativeNotif = new Notification('Native Test', {
        body: 'This is a direct test using Notification API',
        requireInteraction: true,
        renotify: true,
        tag: 'diagnostic-test'
      });
      
      nativeNotif.onshow = () => addResult('✅ Native notification SHOWN');
      nativeNotif.onerror = (e) => addResult(`❌ Native notification ERROR: ${e}`);
      nativeNotif.onclick = () => {
        addResult('✅ Native notification CLICKED');
        nativeNotif.close();
      };

      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      addResult(`❌ Native notification failed: ${error}`);
    }

    // Test 4: Create notification through our wrapper
    addResult('🧪 Test 2: Creating notification through wrapper...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    showToastWithBrowserNotification(
      'Wrapper Test',
      'This notification is created through our wrapper function',
      'info',
      {
        requireInteraction: true,
        onClick: () => addResult('✅ Wrapper notification CLICKED')
      }
    );

    await new Promise(resolve => setTimeout(resolve, 2000));
    addResult('✅ Diagnostic tests complete');
    
    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            🔧 Browser Notification Diagnostics
          </h1>
          
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h2 className="font-bold text-yellow-900 mb-2">⚠️ Important Instructions:</h2>
            <ol className="list-decimal list-inside text-yellow-800 space-y-1">
              <li>Click "Run Diagnostics" below</li>
              <li>Watch the results appear</li>
              <li>When notifications are created, check your system notification center</li>
              <li><strong>macOS:</strong> Top-right corner (clock area)</li>
              <li><strong>Windows:</strong> Bottom-right corner (system tray)</li>
              <li>Make sure "Do Not Disturb" is OFF in system settings</li>
            </ol>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">Current Status</h2>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                notificationPermission === 'granted' ? 'bg-green-100 text-green-800' :
                notificationPermission === 'denied' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {notificationPermission}
              </span>
            </div>
          </div>

          <button
            onClick={runDiagnostics}
            disabled={isRunning}
            className="w-full px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors mb-6"
          >
            {isRunning ? 'Running Diagnostics...' : 'Run Diagnostics'}
          </button>

          {testResults.length > 0 && (
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
              {testResults.map((result, index) => (
                <div key={index} className="mb-1">
                  {result}
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="font-bold text-blue-900 mb-2">🔍 What to Check:</h3>
            <ul className="text-blue-800 text-sm space-y-1">
              <li><strong>macOS:</strong> System Preferences → Notifications → Your Browser → Ensure notifications are enabled</li>
              <li><strong>Windows:</strong> Settings → System → Notifications → Ensure browser notifications are enabled</li>
              <li><strong>Chrome:</strong> chrome://settings/content/notifications (check site is allowed)</li>
              <li><strong>Firefox:</strong> about:preferences#privacy → Permissions → Notifications</li>
              <li><strong>Do Not Disturb:</strong> Make sure it's turned OFF in your OS settings</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
