/**
 * PasswordStrengthIndicator Component  
 * A minimal, shadcn-inspired password strength indicator for Next.js
 */

'use client';

import React from 'react';

interface PasswordStrengthIndicatorProps {
  password: string;
  showText?: boolean;
  className?: string;
}

// Simple password strength calculation
function calculatePasswordStrength(password: string): { score: number; level: string } {
  if (!password) return { score: 0, level: 'none' };
  
  let score = 0;
  
  // Length check
  if (password.length >= 8) score += 25;
  if (password.length >= 12) score += 15;
  
  // Character variety checks
  if (/[a-z]/.test(password)) score += 15;
  if (/[A-Z]/.test(password)) score += 15;
  if (/[0-9]/.test(password)) score += 15;
  if (/[^A-Za-z0-9]/.test(password)) score += 15;
  
  // Determine level
  let level = 'weak';
  if (score >= 80) level = 'strong';
  else if (score >= 60) level = 'good';
  else if (score >= 40) level = 'fair';
  
  return { score: Math.min(score, 100), level };
}

export function PasswordStrengthIndicator({ 
  password, 
  showText = false,
  className = ''
}: PasswordStrengthIndicatorProps) {
  const { score, level } = calculatePasswordStrength(password);
  
  // Color mapping for strength levels
  const getColor = () => {
    switch (level) {
      case 'weak': return '#ef4444'; // red-500
      case 'fair': return '#f97316'; // orange-500
      case 'good': return '#eab308'; // yellow-500
      case 'strong': return '#22c55e'; // green-500
      default: return '#e5e7eb'; // gray-200
    }
  };

  // Text labels for strength levels
  const getText = () => {
    if (!password) return '';
    switch (level) {
      case 'weak': return 'Weak';
      case 'fair': return 'Fair';
      case 'good': return 'Good';
      case 'strong': return 'Strong';
      default: return '';
    }
  };

  return (
    <div className={className} style={{ marginTop: '4px' }}>
      {/* Progress bar */}
      <div 
        style={{
          width: '100%',
          height: '3px',
          backgroundColor: '#e5e7eb',
          borderRadius: '2px',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        <div 
          style={{
            width: `${score}%`,
            height: '100%',
            backgroundColor: getColor(),
            transition: 'width 0.3s ease, background-color 0.3s ease',
            borderRadius: '2px'
          }}
        />
      </div>
      
      {/* Optional text indicator */}
      {showText && password && (
        <p style={{
          fontSize: '12px',
          color: getColor(),
          marginTop: '4px',
          marginBottom: 0,
          fontWeight: '500'
        }}>
          {getText()}
        </p>
      )}
    </div>
  );
}

PasswordStrengthIndicator.displayName = 'PasswordStrengthIndicator';