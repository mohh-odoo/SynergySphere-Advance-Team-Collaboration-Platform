import React, { useState, useEffect } from 'react';

const CelebrationEffect = ({ show, onComplete }) => {
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    if (show) {
      // Create confetti particles
      const newParticles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -10,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        color: ['#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'][Math.floor(Math.random() * 5)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10
      }));
      
      setParticles(newParticles);

      // Animate particles
      const animate = () => {
        setParticles(prev => 
          prev.map(particle => ({
            ...particle,
            x: particle.x + particle.vx,
            y: particle.y + particle.vy,
            vy: particle.vy + 0.1, // gravity
            rotation: particle.rotation + particle.rotationSpeed
          })).filter(particle => particle.y < window.innerHeight + 50)
        );
      };

      const interval = setInterval(animate, 16);
      
      // Clean up after 3 seconds
      setTimeout(() => {
        clearInterval(interval);
        setParticles([]);
        if (onComplete) onComplete();
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Confetti particles */}
      {particles.map(particle => (
        <div
          key={particle.id}
          className="absolute w-2 h-2 rounded-full"
          style={{
            left: particle.x,
            top: particle.y,
            backgroundColor: particle.color,
            width: particle.size,
            height: particle.size,
            transform: `rotate(${particle.rotation}deg)`,
            opacity: Math.max(0, 1 - (particle.y / window.innerHeight))
          }}
        />
      ))}
      
      {/* Success message */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className="bg-white rounded-lg shadow-lg p-6 text-center animate-bounce">
          <div className="text-4xl mb-2">🎉</div>
          <h3 className="text-lg font-semibold text-green-600">Task Completed!</h3>
          <p className="text-sm text-gray-600">Great job! 🚀</p>
        </div>
      </div>
    </div>
  );
};

export default CelebrationEffect;
