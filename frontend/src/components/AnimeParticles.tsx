import React from 'react';

interface ParticleProps {
  className?: string;
  style?: React.CSSProperties;
}

const Particle: React.FC<ParticleProps> = ({ className = '', style = {} }) => (
  <div className={`particle ${className}`} style={style} />
);

const AnimeParticles: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Partículas cósmicas flotantes */}
      <Particle 
        className="particle-1" 
        style={{ top: '10%', left: '10%' }}
      />
      <Particle 
        className="particle-2" 
        style={{ top: '20%', right: '15%' }}
      />
      <Particle 
        className="particle-3" 
        style={{ top: '60%', left: '20%' }}
      />
      <Particle 
        className="particle-1" 
        style={{ top: '80%', right: '25%' }}
      />
      <Particle 
        className="particle-2" 
        style={{ top: '40%', left: '60%' }}
      />
      <Particle 
        className="particle-3" 
        style={{ top: '70%', right: '40%' }}
      />
      
      {/* Partículas adicionales con diferentes animaciones */}
      <div 
        className="absolute top-1/4 left-1/3 w-1 h-1 bg-cosmic rounded-full animate-float opacity-30"
        style={{ animationDelay: '2s' }}
      />
      <div 
        className="absolute top-3/4 right-1/3 w-1.5 h-1.5 bg-white rounded-full animate-float-slow opacity-40"
        style={{ animationDelay: '3s' }}
      />
      <div 
        className="absolute top-1/2 left-2/3 w-2 h-2 bg-cosmic rounded-full animate-pulse opacity-20"
        style={{ animationDelay: '1s' }}
      />
    </div>
  );
};

export default AnimeParticles;
