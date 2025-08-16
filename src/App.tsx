import React, { useState } from 'react';
import { ChevronLeft, Home, Settings, Lightbulb, RotateCcw, Plus, X, Trash2, Wifi, WifiOff, Check, ArrowRight, ArrowLeft, Zap, Circle } from 'lucide-react';

interface ColorProfile {
  id: string;
  colors: string[];
  mode: 'solid' | 'breath' | 'neon' | '4seasons';
  name: string;
}

interface Device {
  id: string;
  name: string;
  type: 'analog_rgb' | 'analog_wrgb' | 'addressable' | 'relay_bulb';
  pins: {
    red?: number;
    green?: number;
    blue?: number;
    white?: number;
    data?: number;
    relay?: number;
  };
  ipAddress?: string;
  isConnected: boolean;
  ledCount?: number;
}

type SetupStep = 'welcome' | 'device_type' | 'pin_config' | 'connection' | 'complete';
type DeviceType = 'analog_rgb' | 'analog_wrgb' | 'addressable' | 'relay_bulb';
type CurrentTab = 'home' | 'control' | 'settings';

function App() {
  const [currentTab, setCurrentTab] = useState<CurrentTab>('home');
  const [brightness, setBrightness] = useState(64);
  const [selectedProfileId, setSelectedProfileId] = useState('profile1');
  const [isVerticalLayout, setIsVerticalLayout] = useState(true);
  const [isDeviceOn, setIsDeviceOn] = useState(true);
  const [showColorEditor, setShowColorEditor] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ColorProfile | null>(null);
  const [tempColor, setTempColor] = useState('#ffffff');
  const [tempMode, setTempMode] = useState<'solid' | 'breath' | 'neon' | '4seasons'>('solid');
  const [tempColors, setTempColors] = useState<string[]>(['#ffffff']);
  const [tempName, setTempName] = useState('');
  const [colorInputMode, setColorInputMode] = useState<'wheel' | 'hex' | 'rgb'>('wheel');
  const [rgbValues, setRgbValues] = useState({ r: 255, g: 255, b: 255 });

  // Device setup states
  const [devices, setDevices] = useState<Device[]>([]);
  const [isFirstTime, setIsFirstTime] = useState(true);
  const [setupStep, setSetupStep] = useState<SetupStep>('welcome');
  const [selectedDeviceType, setSelectedDeviceType] = useState<DeviceType>('analog_rgb');
  const [deviceName, setDeviceName] = useState('');
  const [devicePins, setDevicePins] = useState<Device['pins']>({});
  const [manualIP, setManualIP] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [foundDevices, setFoundDevices] = useState<string[]>([]);
  const [ledCount, setLedCount] = useState(30);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);

  const [colorProfiles, setColorProfiles] = useState<ColorProfile[]>([
    { id: 'profile1', colors: ['#ffffff'], mode: 'solid', name: 'White' },
    { id: 'profile2', colors: ['#3b82f6'], mode: 'solid', name: 'Blue' },
    { id: 'profile3', colors: ['#fbbf24'], mode: 'solid', name: 'Yellow' },
    { id: 'profile4', colors: ['#f472b6'], mode: 'solid', name: 'Pink' },
    { id: 'profile5', colors: ['#8b5cf6'], mode: 'solid', name: 'Purple' },
  ]);

  const selectedProfile = colorProfiles.find(p => p.id === selectedProfileId);
  const selectedColor = selectedProfile?.colors[0] || '#ffffff';

  const circumference = 2 * Math.PI * 45;
  const strokeDasharray = `${(brightness / 100) * circumference} ${circumference}`;

  const modes = [
    { value: 'solid', label: 'Solid' },
    { value: 'breath', label: 'Breath' },
    { value: 'neon', label: 'Neon' },
    { value: '4seasons', label: '4 Seasons' },
  ];

  const deviceTypes = [
    {
      type: 'analog_rgb' as DeviceType,
      title: 'Analog RGB LED Strip',
      description: 'Traditional RGB LED strip with 3 color channels',
      icon: <Zap className="w-8 h-8" />,
      pins: ['red', 'green', 'blue']
    },
    {
      type: 'analog_wrgb' as DeviceType,
      title: 'Analog WRGB LED Strip',
      description: 'RGB LED strip with additional white channel',
      icon: <Zap className="w-8 h-8" />,
      pins: ['white', 'red', 'green', 'blue']
    },
    {
      type: 'addressable' as DeviceType,
      title: 'Addressable LED Strip',
      description: 'WS2812B, WS2815, or similar addressable LEDs',
      icon: <Circle className="w-8 h-8" />,
      pins: ['data']
    },
    {
      type: 'relay_bulb' as DeviceType,
      title: 'Relay Controlled Bulbs',
      description: 'Perfect for ring lights with multiple bulbs',
      icon: <Lightbulb className="w-8 h-8" />,
      pins: ['relay']
    }
  ];

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 255, g: 255, b: 255 };
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  };

  const handleAddProfile = () => {
    setEditingProfile(null);
    setTempColors(['#ffffff']);
    setTempMode('solid');
    setTempName('');
    setTempColor('#ffffff');
    setRgbValues({ r: 255, g: 255, b: 255 });
    setShowColorEditor(true);
  };

  const handleEditProfile = (profile: ColorProfile) => {
    setEditingProfile(profile);
    setTempColors([...profile.colors]);
    setTempMode(profile.mode);
    setTempName(profile.name);
    setTempColor(profile.colors[0]);
    setRgbValues(hexToRgb(profile.colors[0]));
    setShowColorEditor(true);
  };

  const handleDeleteProfile = (profileId: string) => {
    if (colorProfiles.length > 1) {
      setColorProfiles(prev => prev.filter(p => p.id !== profileId));
      if (selectedProfileId === profileId) {
        setSelectedProfileId(colorProfiles.find(p => p.id !== profileId)?.id || '');
      }
    }
  };

  const handleSaveProfile = () => {
    if (tempName.trim() === '') return;

    if (editingProfile) {
      setColorProfiles(prev => prev.map(p => 
        p.id === editingProfile.id 
          ? { ...p, colors: tempColors, mode: tempMode, name: tempName }
          : p
      ));
    } else {
      const newProfile: ColorProfile = {
        id: `profile${Date.now()}`,
        colors: tempColors,
        mode: tempMode,
        name: tempName,
      };
      setColorProfiles(prev => [...prev, newProfile]);
      setSelectedProfileId(newProfile.id);
    }
    setShowColorEditor(false);
  };

  const handleColorChange = (color: string) => {
    setTempColor(color);
    setRgbValues(hexToRgb(color));
    if (tempColors.length > 0) {
      const newColors = [...tempColors];
      newColors[0] = color;
      setTempColors(newColors);
    }
  };

  const handleRgbChange = (component: 'r' | 'g' | 'b', value: number) => {
    const newRgb = { ...rgbValues, [component]: Math.max(0, Math.min(255, value)) };
    setRgbValues(newRgb);
    const hex = rgbToHex(newRgb.r, newRgb.g, newRgb.b);
    setTempColor(hex);
    if (tempColors.length > 0) {
      const newColors = [...tempColors];
      newColors[0] = hex;
      setTempColors(newColors);
    }
  };

  const addColorToProfile = () => {
    if (tempColors.length < 3) {
      setTempColors(prev => [...prev, '#ffffff']);
    }
  };

  const removeColorFromProfile = (index: number) => {
    if (tempColors.length > 1) {
      setTempColors(prev => prev.filter((_, i) => i !== index));
    }
  };

  const updateColorInProfile = (index: number, color: string) => {
    const newColors = [...tempColors];
    newColors[index] = color;
    setTempColors(newColors);
  };

  // Device setup functions
  const startDeviceSetup = () => {
    setSetupStep('device_type');
    setDeviceName('');
    setDevicePins({});
    setManualIP('');
    setFoundDevices([]);
  };

  const selectDeviceType = (type: DeviceType) => {
    setSelectedDeviceType(type);
    setSetupStep('pin_config');
    // Reset pins
    setDevicePins({});
  };

  const updatePin = (pinType: string, value: number) => {
    setDevicePins(prev => ({ ...prev, [pinType]: value }));
  };

  const scanForDevices = () => {
    setIsScanning(true);
    // Simulate scanning
    setTimeout(() => {
      setFoundDevices(['192.168.1.100', '192.168.1.101']);
      setIsScanning(false);
    }, 3000);
  };

  const connectToDevice = (ip: string) => {
    // Simulate connection
    const newDevice: Device = {
      id: `device${Date.now()}`,
      name: deviceName || `${selectedDeviceType.replace('_', ' ').toUpperCase()} Device`,
      type: selectedDeviceType,
      pins: devicePins,
      ipAddress: ip,
      isConnected: true,
      ledCount: selectedDeviceType === 'addressable' ? ledCount : undefined
    };
    
    setDevices(prev => [...prev, newDevice]);
    setSetupStep('complete');
    setIsFirstTime(false);
  };

  const completeSetup = () => {
    setSetupStep('welcome');
    setCurrentTab('control');
  };

  const handleEditDevice = (device: Device) => {
    setEditingDevice(device);
    setSelectedDeviceType(device.type);
    setDeviceName(device.name);
    setDevicePins(device.pins);
    setManualIP(device.ipAddress || '');
    setLedCount(device.ledCount || 30);
    setSetupStep('pin_config');
  };

  const handleDeleteDevice = (deviceId: string) => {
    setDevices(prev => prev.filter(d => d.id !== deviceId));
  };

  const handleReconnectDevice = (device: Device) => {
    // Simulate reconnection attempt
    setDevices(prev => prev.map(d => 
      d.id === device.id 
        ? { ...d, isConnected: Math.random() > 0.3 } // 70% success rate
        : d
    ));
  };

  const handleUpdateDevice = () => {
    if (editingDevice) {
      setDevices(prev => prev.map(d => 
        d.id === editingDevice.id 
          ? {
              ...d,
              name: deviceName,
              pins: devicePins,
              ledCount: selectedDeviceType === 'addressable' ? ledCount : undefined
            }
          : d
      ));
      setEditingDevice(null);
      setSetupStep('welcome');
      setCurrentTab('settings');
    }
  };

  const renderWelcomeScreen = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Floating background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/30 rounded-full animate-pulse" style={{ animationDelay: '0s' }}></div>
        <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-cyan-300/40 rounded-full animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-1/3 left-1/3 w-1.5 h-1.5 bg-white/20 rounded-full animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-purple-300/30 rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
      </div>

      <div className="mb-12 relative">
        {/* Main logo with glow effect */}
        <div className="relative mb-8">
          <div className="w-32 h-32 bg-gradient-to-br from-white/30 to-white/10 rounded-full flex items-center justify-center mb-6 relative backdrop-blur-sm border border-white/20 shadow-2xl">
            {/* Animated glow rings */}
            <div className="absolute inset-0 rounded-full bg-white/10 animate-ping"></div>
            <div className="absolute inset-2 rounded-full bg-white/5 animate-pulse"></div>
            
            <Lightbulb className="w-16 h-16 text-white drop-shadow-lg relative z-10" />
            
            {/* Subtle rotating border */}
            <div className="absolute inset-0 rounded-full border-2 border-transparent bg-gradient-to-r from-white/40 via-transparent to-cyan-300/40 animate-spin" style={{ animationDuration: '8s' }}></div>
          </div>
          
          {/* Light rays emanating from logo */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-64 h-64 opacity-20">
              <div className="absolute top-1/2 left-1/2 w-0.5 h-16 bg-white transform -translate-x-1/2 -translate-y-full rotate-0 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-12 bg-white transform -translate-x-1/2 -translate-y-full rotate-45 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-14 bg-white transform -translate-x-1/2 -translate-y-full rotate-90 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-10 bg-white transform -translate-x-1/2 -translate-y-full rotate-135 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-16 bg-white transform -translate-x-1/2 -translate-y-full rotate-180 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-12 bg-white transform -translate-x-1/2 -translate-y-full rotate-225 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-14 bg-white transform -translate-x-1/2 -translate-y-full rotate-270 origin-bottom"></div>
              <div className="absolute top-1/2 left-1/2 w-0.5 h-10 bg-white transform -translate-x-1/2 -translate-y-full rotate-315 origin-bottom"></div>
            </div>
          </div>
        </div>
        
        {/* Animated title */}
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-white mb-2 tracking-tight">
            Welcome to 
            <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent animate-pulse">
              {" "}Smart Light
            </span>
          </h1>
          <div className="w-24 h-1 bg-gradient-to-r from-transparent via-white to-transparent mx-auto opacity-60"></div>
        </div>
        
        <p className="text-white/90 text-lg mb-12 max-w-lg leading-relaxed">
          Transform your space with intelligent lighting control. Set up your ESP32 devices and create stunning lighting experiences with custom colors, effects, and automation.
        </p>
      </div>
      
      {devices.length === 0 ? (
        <div className="space-y-8">
          {/* Feature highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-8">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Multiple LED Types</h3>
              <p className="text-white/70 text-sm">Support for RGB, WRGB, and addressable LED strips</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                <Wifi className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Auto Discovery</h3>
              <p className="text-white/70 text-sm">Automatically find and connect to ESP32 devices</p>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-400 to-pink-600 rounded-xl flex items-center justify-center mb-4 mx-auto">
                <Circle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-white font-semibold mb-2">Custom Effects</h3>
              <p className="text-white/70 text-sm">Create breathing, neon, and seasonal lighting effects</p>
            </div>
          </div>
          
          {/* Main CTA */}
          <div className="relative">
            <button
              onClick={startDeviceSetup}
              className="group bg-gradient-to-r from-white to-gray-100 text-purple-600 px-10 py-5 rounded-2xl font-bold text-xl hover:from-gray-100 hover:to-white transition-all duration-300 flex items-center space-x-3 shadow-2xl hover:shadow-white/20 hover:scale-105 transform"
            >
              <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <span>Add Your First Device</span>
            </button>
            
            {/* Button glow effect */}
            <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl opacity-50 group-hover:opacity-70 transition-opacity duration-300 -z-10"></div>
          </div>
        </div>
      ) : (
        <div className="space-y-6 w-full max-w-2xl">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Your Smart Devices</h2>
            <p className="text-white/70">Manage and control your connected ESP32 devices</p>
          </div>
          
          <div className="grid gap-4">
            {devices.map((device, index) => (
              <div 
                key={device.id} 
                className="bg-white/15 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:bg-white/20 transition-all duration-300 transform hover:scale-[1.02]"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    {/* Device type icon */}
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      device.isConnected 
                        ? 'bg-gradient-to-br from-green-400 to-green-600' 
                        : 'bg-gradient-to-br from-gray-400 to-gray-600'
                    }`}>
                      {device.type === 'relay_bulb' ? (
                        <Lightbulb className="w-6 h-6 text-white" />
                      ) : device.type === 'addressable' ? (
                        <Circle className="w-6 h-6 text-white" />
                      ) : (
                        <Zap className="w-6 h-6 text-white" />
                      )}
                    </div>
                    
                    <div className="text-left">
                      <h3 className="text-white font-semibold text-lg">{device.name}</h3>
                      <p className="text-white/60 text-sm capitalize">
                        {device.type.replace('_', ' ')} 
                        {device.ledCount && ` • ${device.ledCount} LEDs`}
                      </p>
                    </div>
                  </div>
                  
                  {/* Status indicator */}
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      device.isConnected ? 'bg-green-400 shadow-lg shadow-green-400/50' : 'bg-red-400 shadow-lg shadow-red-400/50'
                    }`}>
                      {device.isConnected && (
                        <div className="w-3 h-3 rounded-full bg-green-400 animate-ping"></div>
                      )}
                    </div>
                    <span className={`text-sm font-medium ${
                      device.isConnected ? 'text-green-300' : 'text-red-300'
                    }`}>
                      {device.isConnected ? 'Online' : 'Offline'}
                    </span>
                  </div>
                </div>
                
                {/* Device details */}
                <div className="bg-white/10 rounded-xl p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-white/60 mb-1">IP Address</p>
                      <p className="text-white font-mono">{device.ipAddress || 'Not assigned'}</p>
                    </div>
                    <div>
                      <p className="text-white/60 mb-1">GPIO Pins</p>
                      <p className="text-white font-mono text-xs">
                        {Object.entries(device.pins)
                          .filter(([_, value]) => value !== undefined)
                          .map(([key, value]) => `${key.charAt(0).toUpperCase()}${value}`)
                          .join(' • ')}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Quick action button */}
                <button
                  onClick={() => setCurrentTab('control')}
                  className="w-full bg-gradient-to-r from-white/20 to-white/10 backdrop-blur-sm rounded-xl py-3 text-white font-medium hover:from-white/30 hover:to-white/20 transition-all duration-300 flex items-center justify-center space-x-2 border border-white/20"
                </div>
                >
                  <Lightbulb className="w-5 h-5" />
                  <span>Control Device</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          
          {/* Add device button */}
          <div className="relative">
            <button
              onClick={startDeviceSetup}
              className="group w-full bg-white/15 backdrop-blur-md rounded-2xl p-6 text-white hover:bg-white/25 transition-all duration-300 flex items-center justify-center space-x-3 border-2 border-dashed border-white/30 hover:border-white/50 transform hover:scale-[1.02]"
            >
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center group-hover:rotate-90 transition-transform duration-300">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-lg font-semibold">Add Another Device</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  const renderDeviceTypeSelection = () => (
    <div className="flex-1 flex flex-col p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setSetupStep('welcome')}
          className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 mr-4"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-white">Choose Device Type</h2>
      </div>
      
      <div className="grid grid-cols-1 gap-4 max-w-2xl mx-auto">
        {deviceTypes.map((device) => (
          <button
            key={device.type}
            onClick={() => selectDeviceType(device.type)}
            className="bg-white/20 backdrop-blur-md rounded-xl p-6 text-left hover:bg-white/30 transition-all duration-200 flex items-center space-x-4"
          >
            <div className="text-white">
              {device.icon}
            </div>
            <div className="flex-1">
              <h3 className="text-white font-semibold text-lg mb-1">{device.title}</h3>
              <p className="text-white/70">{device.description}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-white/60" />
          </button>
        ))}
      </div>
    </div>
  );

  const renderPinConfiguration = () => {
    const currentDeviceType = deviceTypes.find(d => d.type === selectedDeviceType);
    
    return (
      <div className="flex-1 flex flex-col p-6">
        <div className="flex items-center mb-6">
          <button
            onClick={() => setSetupStep('device_type')}
            className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 mr-4"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-white">Configure Pins</h2>
        </div>
        
        <div className="max-w-md mx-auto space-y-6">
          <div className="bg-white/20 backdrop-blur-md rounded-xl p-6">
            <h3 className="text-white font-semibold text-lg mb-4">{currentDeviceType?.title}</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-white/80 text-sm font-medium mb-2">Device Name</label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  placeholder="My LED Strip"
                  className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                />
              </div>
              
              {currentDeviceType?.pins.map((pinType) => (
                <div key={pinType}>
                  <label className="block text-white/80 text-sm font-medium mb-2 capitalize">
                    {pinType} Pin (GPIO)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="39"
                    value={devicePins[pinType as keyof Device['pins']] || ''}
                    onChange={(e) => updatePin(pinType, parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>
              ))}
              
              {selectedDeviceType === 'addressable' && (
                <div>
                  <label className="block text-white/80 text-sm font-medium mb-2">Number of LEDs</label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={ledCount}
                    onChange={(e) => setLedCount(parseInt(e.target.value) || 30)}
                    className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>
              )}
            </div>
          </div>
          
          <button
            onClick={() => setSetupStep('connection')}
            disabled={!deviceName.trim() || currentDeviceType?.pins.some(pin => !devicePins[pin as keyof Device['pins']])}
            className="w-full bg-white text-purple-600 py-3 rounded-xl font-semibold hover:bg-white/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {editingDevice ? 'Update Device' : 'Next: Connect to ESP32'}
          </button>
          
          {editingDevice && (
            <button
              onClick={handleUpdateDevice}
              className="w-full bg-green-500 text-white py-3 rounded-xl font-semibold hover:bg-green-600 transition-all duration-200 mt-3"
            >
              Save Changes
            </button>
          )}
        </div>
      </div>
    );
  };

  const renderConnectionSetup = () => (
    <div className="flex-1 flex flex-col p-6">
      <div className="flex items-center mb-6">
        <button
          onClick={() => setSetupStep('pin_config')}
          className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200 mr-4"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-2xl font-bold text-white">
          {editingDevice ? 'Edit Device' : 'Configure Pins'}
        </h2>
      </div>
      
      <div className="max-w-md mx-auto space-y-6">
        <div className="bg-white/20 backdrop-blur-md rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-4">Auto Discovery</h3>
          <p className="text-white/70 text-sm mb-4">
            Make sure your ESP32 is connected to the same WiFi network.
          </p>
          
          <button
            onClick={scanForDevices}
            disabled={isScanning}
            className="w-full bg-white/30 text-white py-3 rounded-xl font-semibold hover:bg-white/40 transition-all duration-200 disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {isScanning ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Scanning...</span>
              </>
            ) : (
              <>
                <Wifi className="w-4 h-4" />
                <span>Scan for Devices</span>
              </>
            )}
          </button>
          
          {foundDevices.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-white/80 text-sm">Found devices:</p>
              {foundDevices.map((ip) => (
                <button
                  key={ip}
                  onClick={() => connectToDevice(ip)}
                  className="w-full bg-green-500/20 border border-green-400/30 text-white py-2 px-3 rounded-lg hover:bg-green-500/30 transition-all duration-200 flex items-center justify-between"
                >
                  <span>{ip}</span>
                  <Check className="w-4 h-4" />
                </button>
              ))}
            </div>
          )}
        </div>
        
        <div className="bg-white/20 backdrop-blur-md rounded-xl p-6">
          <h3 className="text-white font-semibold text-lg mb-4">Manual Connection</h3>
          <div className="space-y-4">
            <input
              type="text"
              value={manualIP}
              onChange={(e) => setManualIP(e.target.value)}
              placeholder="192.168.1.100"
              className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg text-white placeholder-white/50 focus:ring-2 focus:ring-white/50 focus:border-transparent"
            />
            <button
              onClick={() => connectToDevice(manualIP)}
              disabled={!manualIP.trim()}
              className="w-full bg-white text-purple-600 py-3 rounded-xl font-semibold hover:bg-white/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Connect Manually
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderSetupComplete = () => (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
        <Check className="w-12 h-12 text-green-400" />
      </div>
      <h2 className="text-3xl font-bold text-white mb-4">Setup Complete!</h2>
      <p className="text-white/80 text-lg mb-8 max-w-md">
        Your device has been successfully configured and connected. You can now start controlling your lights.
      </p>
      <button
        onClick={completeSetup}
        className="bg-white text-purple-600 px-8 py-4 rounded-2xl font-semibold text-lg hover:bg-white/90 transition-all duration-200"
      >
        Start Controlling Lights
      </button>
    </div>
  );

  const renderHomeTab = () => {
    if (setupStep === 'welcome') return renderWelcomeScreen();
    if (setupStep === 'device_type') return renderDeviceTypeSelection();
    if (setupStep === 'pin_config') return renderPinConfiguration();
    if (setupStep === 'connection') return renderConnectionSetup();
    if (setupStep === 'complete') return renderSetupComplete();
    return renderWelcomeScreen();
  };

  const renderControlTab = () => (
    <>
      {/* Header */}
      <div className="flex items-center justify-between p-6 pt-12">
        <button className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200">
          <ChevronLeft className="w-5 h-5" />
        </button>
        
        <h1 className="text-white text-xl font-semibold">Smart Light</h1>
        
        <div className="flex space-x-2">
          <button
            onClick={() => setIsVerticalLayout(!isVerticalLayout)}
            className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-all duration-200 flex items-center space-x-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm font-medium">
              {isVerticalLayout ? 'Vertical' : 'Horizontal'}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex ${isVerticalLayout ? 'flex-col' : 'flex-row'}`}>
        {/* Left Sidebar */}
        <div className={`${isVerticalLayout ? 'h-1/4 w-full' : 'w-1/4 h-full'} flex flex-col items-center justify-center`}>
          <div>
            <button
              onClick={() => setIsDeviceOn(!isDeviceOn)}
              className="relative w-16 h-20 flex flex-col items-center justify-center hover:scale-105 transition-all duration-200"
            >
              {/* Hanging Cord */}
              <div className="w-0.5 h-6 bg-black mb-1"></div>
              
              {/* Lamp Shade */}
              <div className="w-12 h-8 bg-gradient-to-b from-gray-800 to-gray-900 rounded-b-lg shadow-lg relative z-10">
                <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-8 h-1 bg-gray-600 rounded-full"></div>
              </div>
              
              {/* Focused Downward Glow Effect */}
              {isDeviceOn && (
                <div 
                  className="absolute top-12 w-0 h-0 opacity-40 transition-all duration-300"
                  style={{
                    borderLeft: '40px solid transparent',
                    borderRight: '40px solid transparent',
                    borderBottom: `120px solid ${selectedColor}`,
                    filter: 'blur(2px)',
                  }}
                />
              )}
              
              {/* Secondary glow layer for more intensity */}
              {isDeviceOn && (
                <div 
                  className="absolute top-14 w-0 h-0 opacity-25 transition-all duration-300"
                  style={{
                    borderLeft: '30px solid transparent',
                    borderRight: '30px solid transparent',
                    borderBottom: `90px solid ${selectedColor}`,
                    filter: 'blur(1px)',
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Center Content */}
        <div className={`flex-1 flex flex-col items-center justify-center ${isVerticalLayout ? 'space-y-6' : 'space-y-8'}`}>
          {/* Circular Progress */}
          <div className="relative">
            <svg className="w-40 h-40 transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="3"
                fill="none"
              />
              <circle
                cx="50"
                cy="50"
                r="45"
                stroke="white"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
                strokeDasharray={strokeDasharray}
                className="transition-all duration-300 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-light text-white">{brightness}%</span>
              <span className="text-sm text-white/80 mt-1">Brightness</span>
            </div>
          </div>

          {/* Brightness Slider */}
          <div className={`${isVerticalLayout ? 'w-64' : 'w-80'} relative`}>
            <input
              type="range"
              min="0"
              max="100"
              value={brightness}
              onChange={(e) => setBrightness(parseInt(e.target.value))}
              className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
              style={{
                background: `linear-gradient(to right, white 0%, white ${brightness}%, rgba(255,255,255,0.2) ${brightness}%, rgba(255,255,255,0.2) 100%)`
              }}
            />
          </div>
        </div>

        {/* Right Sidebar - Colors */}
        <div className={`${isVerticalLayout ? 'h-1/4 w-full' : 'w-1/4 h-full'} flex ${isVerticalLayout ? 'flex-row' : 'flex-col'} items-center justify-center`}>
          <div className="flex flex-col items-center space-y-4">
            <h3 className="text-white text-sm font-medium text-center">Color Profiles</h3>
            <div className={`flex ${isVerticalLayout ? 'flex-row space-x-3' : 'flex-col space-y-3'}`}>
              {colorProfiles.map((profile) => (
                <div key={profile.id} className="relative group">
                  <button
                    onClick={() => setSelectedProfileId(profile.id)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      handleEditProfile(profile);
                    }}
                    className={`w-12 h-12 rounded-full border-3 transition-all duration-200 hover:scale-110 relative ${
                      selectedProfileId === profile.id ? 'border-white shadow-lg ring-2 ring-white/50' : 'border-white/40'
                    }`}
                    style={{ 
                      background: profile.colors.length > 1 
                        ? `linear-gradient(45deg, ${profile.colors.join(', ')})`
                        : profile.colors[0] 
                    }}
                  >
                    {selectedProfileId === profile.id && (
                      <div className="absolute inset-0 rounded-full bg-white/20 animate-pulse"></div>
                    )}
                  </button>
                  
                  {/* Delete button on hover */}
                  {colorProfiles.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteProfile(profile.id);
                      }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  )}
                </div>
              ))}
              
              {/* Add new profile button */}
              <button
                onClick={handleAddProfile}
                className="w-12 h-12 rounded-full border-3 border-dashed border-white/60 flex items-center justify-center text-white/60 hover:text-white hover:border-white transition-all duration-200 hover:scale-110"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-purple-500 to-cyan-400 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32 bg-white rounded-full blur-xl"></div>
        <div className="absolute bottom-20 right-10 w-24 h-24 bg-cyan-300 rounded-full blur-lg"></div>
      </div>

      <div className="relative z-10 min-h-screen flex flex-col">
        {/* Tab Content */}
        {currentTab === 'home' && renderHomeTab()}
        {currentTab === 'control' && renderControlTab()}
        {currentTab === 'settings' && (
          <div className="flex-1 flex flex-col p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Device Settings</h2>
              <button
                onClick={startDeviceSetup}
                className="bg-white/20 backdrop-blur-md rounded-xl px-4 py-2 text-white hover:bg-white/30 transition-all duration-200 flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Device</span>
              </button>
            </div>
            
            {devices.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Settings className="w-16 h-16 text-white/60 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Devices Found</h3>
                  <p className="text-white/70 mb-6">Add your first ESP32 device to get started</p>
                  <button
                    onClick={startDeviceSetup}
                    className="bg-white text-purple-600 px-6 py-3 rounded-xl font-semibold hover:bg-white/90 transition-all duration-200 flex items-center space-x-2 mx-auto"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Add Device</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-w-2xl mx-auto w-full">
                {devices.map((device) => (
                  <div key={device.id} className="bg-white/20 backdrop-blur-md rounded-xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-4 h-4 rounded-full ${device.isConnected ? 'bg-green-400' : 'bg-red-400'}`} />
                        <div>
                          <h3 className="text-white font-semibold text-lg">{device.name}</h3>
                          <p className="text-white/60 text-sm capitalize">{device.type.replace('_', ' ')}</p>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleEditDevice(device)}
                          className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center text-white hover:bg-white/30 transition-all duration-200"
                        >
                          <Settings className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteDevice(device.id)}
                          className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center text-red-300 hover:bg-red-500/30 transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-white/60 mb-1">IP Address</p>
                        <p className="text-white font-mono">{device.ipAddress || 'Not connected'}</p>
                      </div>
                      <div>
                        <p className="text-white/60 mb-1">Status</p>
                        <p className={`font-medium ${device.isConnected ? 'text-green-400' : 'text-red-400'}`}>
                          {device.isConnected ? 'Connected' : 'Disconnected'}
                        </p>
                      </div>
                      {device.ledCount && (
                        <div>
                          <p className="text-white/60 mb-1">LED Count</p>
                          <p className="text-white">{device.ledCount} LEDs</p>
                        </div>
                      )}
                      <div>
                        <p className="text-white/60 mb-1">GPIO Pins</p>
                        <p className="text-white font-mono text-xs">
                          {Object.entries(device.pins)
                            .filter(([_, value]) => value !== undefined)
                            .map(([key, value]) => `${key.toUpperCase()}: ${value}`)
                            .join(', ')}
                        </p>
                      </div>
                    </div>
                    
                    {!device.isConnected && (
                      <div className="mt-4 pt-4 border-t border-white/20">
                        <button
                          onClick={() => handleReconnectDevice(device)}
                          className="w-full bg-white/20 text-white py-2 rounded-lg hover:bg-white/30 transition-all duration-200 flex items-center justify-center space-x-2"
                        >
                          <Wifi className="w-4 h-4" />
                          <span>Reconnect</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Bottom Navigation */}
        <div className="p-6">
          <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4">
            <div className="flex justify-center space-x-12">
              <button 
                onClick={() => setCurrentTab('home')}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  currentTab === 'home' ? 'bg-white/30 text-white' : 'text-white/60 hover:text-white hover:bg-white/20'
                }`}
              >
                <Home className="w-6 h-6" />
              </button>
              <button 
                onClick={() => setCurrentTab('control')}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  currentTab === 'control' ? 'bg-white/30 text-white' : 'text-white/60 hover:text-white hover:bg-white/20'
                }`}
              >
                <Lightbulb className="w-6 h-6" />
              </button>
              <button 
                onClick={() => setCurrentTab('settings')}
                className={`p-3 rounded-xl transition-all duration-200 ${
                  currentTab === 'settings' ? 'bg-white/30 text-white' : 'text-white/60 hover:text-white hover:bg-white/20'
                }`}
              >
                <Settings className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Color Editor Modal */}
      {showColorEditor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-800">
                {editingProfile ? 'Edit Profile' : 'New Profile'}
              </h2>
              <button
                onClick={() => setShowColorEditor(false)}
                className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Name */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Profile Name</label>
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="Enter profile name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Mode Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Mode</label>
              <div className="grid grid-cols-2 gap-2">
                {modes.map((mode) => (
                  <button
                    key={mode.value}
                    onClick={() => setTempMode(mode.value as any)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      tempMode === mode.value
                        ? 'bg-purple-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Colors ({tempColors.length}/3)
              </label>
              <div className="space-y-3">
                {tempColors.map((color, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div
                      className="w-8 h-8 rounded-full border-2 border-gray-300"
                      style={{ backgroundColor: color }}
                    />
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => updateColorInProfile(index, e.target.value)}
                      className="w-16 h-8 rounded border-0 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => updateColorInProfile(index, e.target.value)}
                      className="flex-1 px-2 py-1 border border-gray-300 rounded text-sm"
                    />
                    {tempColors.length > 1 && (
                      <button
                        onClick={() => removeColorFromProfile(index)}
                        className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center hover:bg-red-200 transition-colors"
                      >
                        <X className="w-3 h-3 text-red-600" />
                      </button>
                    )}
                  </div>
                ))}
                
                {tempColors.length < 3 && (
                  <button
                    onClick={addColorToProfile}
                    className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-gray-400 hover:text-gray-600 transition-colors flex items-center justify-center space-x-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Color</span>
                  </button>
                )}
              </div>
            </div>

            {/* Color Input Mode Tabs */}
            <div className="mb-4">
              <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                {(['wheel', 'hex', 'rgb'] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setColorInputMode(mode)}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
                      colorInputMode === mode
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {mode.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Input */}
            <div className="mb-6">
              {colorInputMode === 'wheel' && (
                <input
                  type="color"
                  value={tempColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-full h-32 rounded-lg border-0 cursor-pointer"
                />
              )}
              
              {colorInputMode === 'hex' && (
                <input
                  type="text"
                  value={tempColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  placeholder="#ffffff"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              )}
              
              {colorInputMode === 'rgb' && (
                <div className="space-y-3">
                  {(['r', 'g', 'b'] as const).map((component) => (
                    <div key={component} className="flex items-center space-x-3">
                      <label className="w-4 text-sm font-medium text-gray-700 uppercase">
                        {component}
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="255"
                        value={rgbValues[component]}
                        onChange={(e) => handleRgbChange(component, parseInt(e.target.value))}
                        className="flex-1"
                      />
                      <input
                        type="number"
                        min="0"
                        max="255"
                        value={rgbValues[component]}
                        onChange={(e) => handleRgbChange(component, parseInt(e.target.value) || 0)}
                        className="w-16 px-2 py-1 border border-gray-300 rounded text-sm"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={() => setShowColorEditor(false)}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={tempName.trim() === ''}
                className="flex-1 py-2 px-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          border: none;
          box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        }
      `}</style>
    </div>
  );
}

export default App;