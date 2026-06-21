import React from 'react';

export default function BrandAvatar() {
  return (
    <div className="brand-avatar-section">
      <div className="brand-avatar-circle">
        <span className="brand-avatar-text">RB</span>
        <span className="brand-status-dot" title="Online"></span>
      </div>
      <div className="brand-info">
        <div className="brand-name">RecruitBot</div>
        <div className="brand-status">Online</div>
      </div>
    </div>
  );
}
