import React, { useEffect, useState } from 'react';

interface AnimeEffectProps {
  children: React.ReactNode;
  effect?: 'slide' | 'fade' | 'scale' | 'glow' | 'float';
  delay?: number;
  duration?: number;
  trigger?: 'hover' | 'scroll' | 'click' | 'always';
}

const AnimeEffect: React.FC<AnimeEffectProps> = ({ 
  children, 
  effect = 'fade', 
  delay = 0, 
  duration = 0.8,
  trigger = 'always'
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (trigger === 'always') {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [delay, trigger]);

  const getAnimationClass = () => {
    if (trigger === 'hover') {
      return isHovered ? `animate-${effect}` : '';
    }
    
    if (trigger === 'scroll') {
      return isVisible ? `animate-${effect}` : '';
    }
    
    return `animate-${effect}`;
  };

  const handleMouseEnter = () => {
    if (trigger === 'hover') {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    if (trigger === 'hover') {
      setIsHovered(false);
    }
  };

  return (
    <div
      className={getAnimationClass()}
      style={{ 
        animationDelay: `${delay}s`,
        animationDuration: `${duration}s`
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </div>
  );
};

// Componente para efectos de resplandor anime
export const AnimeGlow: React.FC<{ children: React.ReactNode; intensity?: 'soft' | 'medium' | 'intense' }> = ({ 
  children, 
  intensity = 'medium' 
}) => {
  const glowClass = intensity === 'soft' ? 'animate-glow-pulse' : 
                   intensity === 'intense' ? 'animate-glow-intense' : 
                   'animate-glow-pulse';
  
  return (
    <div className={`${glowClass} text-anime-glow`}>
      {children}
    </div>
  );
};

// Componente para efectos de flotación anime
export const AnimeFloat: React.FC<{ children: React.ReactNode; speed?: 'slow' | 'normal' | 'fast' }> = ({ 
  children, 
  speed = 'normal' 
}) => {
  const floatClass = speed === 'slow' ? 'animate-float-slow' : 
                    speed === 'fast' ? 'animate-float' : 
                    'animate-float';
  
  return (
    <div className={floatClass}>
      {children}
    </div>
  );
};

// Componente para efectos de partículas de anime
export const AnimeParticle: React.FC<{ 
  type?: 'star' | 'circle' | 'diamond';
  color?: 'cosmic' | 'white' | 'cosmic-purple';
  size?: 'small' | 'medium' | 'large';
  animation?: 'float' | 'pulse' | 'spin' | 'bounce';
}> = ({ 
  type = 'circle', 
  color = 'cosmic', 
  size = 'medium',
  animation = 'float'
}) => {
  const sizeClasses = {
    small: 'w-1 h-1',
    medium: 'w-2 h-2',
    large: 'w-3 h-3'
  };

  const colorClasses = {
    cosmic: 'bg-cosmic',
    white: 'bg-white',
    'cosmic-purple': 'bg-cosmic-purple'
  };

  const animationClasses = {
    float: 'animate-float',
    pulse: 'animate-pulse',
    spin: 'animate-spin-slow',
    bounce: 'animate-bounce-gentle'
  };

  const shapeClasses = {
    star: 'star-shape',
    circle: 'rounded-full',
    diamond: 'diamond-shape'
  };

  return (
    <div 
      className={`
        ${sizeClasses[size]} 
        ${colorClasses[color]} 
        ${animationClasses[animation]} 
        ${shapeClasses[type]}
        absolute pointer-events-none opacity-60
      `}
    />
  );
};

// Componente para efectos de texto anime
export const AnimeText: React.FC<{ 
  children: React.ReactNode; 
  effect?: 'glow' | 'slide' | 'fade' | 'scale';
  delay?: number;
}> = ({ children, effect = 'fade', delay = 0 }) => {
  const effectClasses = {
    glow: 'text-anime-glow',
    slide: 'animate-slide-in-left',
    fade: 'animate-fade-in-up',
    scale: 'animate-fade-in-scale'
  };

  return (
    <span 
      className={effectClasses[effect]}
      style={{ animationDelay: `${delay}s` }}
    >
      {children}
    </span>
  );
};

export default AnimeEffect;
