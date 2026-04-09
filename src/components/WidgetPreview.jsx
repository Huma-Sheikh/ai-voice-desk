import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function WidgetPreview({ config, mode, websiteUrl }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const canvasRef = useRef(null);

  // Animated sphere effect
  useEffect(() => {
    if (!canvasRef.current || !isOpen) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = 300;
    canvas.width = size;
    canvas.height = size;

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = 120;
    const dots = [];

    // Create dots in a sphere pattern
    for (let i = 0; i < 2000; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      
      dots.push({
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: radius * Math.sin(phi) * Math.sin(theta),
        z: radius * Math.cos(phi),
        originalZ: radius * Math.cos(phi),
      });
    }

    let rotation = 0;

    function animate() {
      ctx.clearRect(0, 0, size, size);
      rotation += 0.005;

      dots.forEach(dot => {
        // Rotate
        const rotatedX = dot.x * Math.cos(rotation) - dot.z * Math.sin(rotation);
        const rotatedZ = dot.x * Math.sin(rotation) + dot.z * Math.cos(rotation);

        // Add wave effect when listening
        const wave = isListening ? Math.sin(rotation * 3 + dot.originalZ * 0.05) * 10 : 0;
        const finalZ = rotatedZ + wave;

        // Project to 2D
        const scale = 200 / (200 + finalZ);
        const x2d = rotatedX * scale + centerX;
        const y2d = dot.y * scale + centerY;

        // Calculate opacity based on z position
        const opacity = (finalZ + radius) / (2 * radius);

        // Draw dot
        ctx.fillStyle = `rgba(${parseInt(config.accentColor?.slice(1, 3) || '10', 16)}, ${parseInt(config.accentColor?.slice(3, 5) || 'b9', 16)}, ${parseInt(config.accentColor?.slice(5, 7) || '81', 16)}, ${opacity * 0.8})`;
        ctx.beginPath();
        ctx.arc(x2d, y2d, 1.5 * scale, 0, Math.PI * 2);
        ctx.fill();
      });

      requestAnimationFrame(animate);
    }

    animate();
  }, [isOpen, isListening, config.accentColor]);

  const bgColor = config.backgroundColor === 'dark' ? 'bg-slate-900' : 'bg-slate-50';
  const textColor = config.backgroundColor === 'dark' ? 'text-white' : 'text-slate-900';
  const secondaryTextColor = config.backgroundColor === 'dark' ? 'text-slate-300' : 'text-slate-600';

  if (mode === 'website') {
    return (
      <div className="w-full h-full relative bg-slate-100">
        {/* Simulated Website Background */}
        <div className="w-full h-full flex items-center justify-center">
          <div className="text-center p-8">
            <div className="w-24 h-24 mx-auto mb-4 bg-slate-200 rounded-lg flex items-center justify-center">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
            </div>
            <p className="text-sm text-slate-600 font-medium">{websiteUrl}</p>
            <p className="text-xs text-slate-500 mt-2">Your website content appears here</p>
          </div>
        </div>

        {/* Widget Bubble Button */}
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="absolute bottom-6 right-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-50"
            style={{ backgroundColor: config.accentColor }}
          >
            <Phone className="w-7 h-7 text-white" />
          </button>
        )}

        {/* Widget Modal */}
        {isOpen && (
          <div className="absolute bottom-6 right-6 w-[420px] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                <span className="font-semibold text-slate-800">Test Your Agent</span>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-slate-500 hover:text-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Widget Content */}
            <div className={`flex items-center justify-center p-8 ${bgColor}`}>
              <div className="text-center space-y-6">
                {/* Animated Sphere */}
                <div className="relative w-[300px] h-[300px] mx-auto flex items-center justify-center">
                  <canvas 
                    ref={canvasRef}
                    className="absolute inset-0"
                  />
                </div>

                {/* Agent Name */}
                <div>
                  <h2 className={`text-xl font-semibold mb-2 ${textColor}`}>
                    {config.agentName || 'My Widget Assistant'}
                  </h2>
                  <div className="flex items-center justify-center gap-2" style={{ color: config.accentColor }}>
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: config.accentColor }}></div>
                    <span className="text-sm font-medium">Available</span>
                  </div>
                </div>

                {/* Start Call Button */}
                <Button 
                  size="lg"
                  onClick={() => setIsListening(!isListening)}
                  className="text-white text-base px-8 h-12 rounded-lg shadow-lg hover:shadow-xl transition-all"
                  style={{ backgroundColor: config.accentColor }}
                >
                  {isListening ? 'End call' : 'Start a call'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Standard preview mode
  return (
    <div className="w-full h-full flex items-center justify-center bg-slate-100 p-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span className="font-semibold text-slate-800">Test Your Agent</span>
          </div>
          <button className="text-slate-500 hover:text-slate-700">
            <span className="text-sm font-medium">Close</span>
          </button>
        </div>

        {/* Content */}
        <div className={`p-8 text-center space-y-6 ${bgColor}`}>
          {/* Animated Sphere */}
          <div className="relative w-[300px] h-[300px] mx-auto flex items-center justify-center">
            <canvas 
              ref={canvasRef}
              className="absolute inset-0"
            />
          </div>

          <div>
            <h2 className={`text-xl font-semibold mb-2 ${textColor}`}>
              {config.agentName || 'My Widget Assistant'}
            </h2>
            <div className="flex items-center justify-center gap-2" style={{ color: config.accentColor }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: config.accentColor }}></div>
              <span className="text-sm font-medium">Available</span>
            </div>
          </div>

          <Button 
            size="lg"
            onClick={() => setIsListening(!isListening)}
            className="text-white px-8 h-12 rounded-lg shadow-lg hover:shadow-xl transition-all"
            style={{ backgroundColor: config.accentColor }}
          >
            {isListening ? 'End call' : 'Start a call'}
          </Button>
        </div>
      </div>
    </div>
  );
}