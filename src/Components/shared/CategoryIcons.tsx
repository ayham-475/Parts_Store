import React from 'react';
import { CategoryId } from '../../types/landing';

export function CategoryIcon({ id }: { id: CategoryId }) {
  switch (id) {
    case 'bedrooms':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#FDF8EE" />
          <rect x="12" y="18" width="32" height="14" rx="4" fill="#141B29" />
          <rect x="15" y="21" width="11" height="7" rx="2" fill="#FDE68A" />
          <rect x="30" y="21" width="11" height="7" rx="2" fill="#FDE68A" />
          <rect x="9" y="28" width="38" height="12" rx="4" fill="#C8922D" />
          <path d="M13 40V44M43 40V44" stroke="#141B29" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'sofas':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#EEF6F4" />
          <path d="M12 24C12 19.5817 15.5817 16 20 16H36C40.4183 16 44 19.5817 44 24V34H12V24Z" fill="#0F766E" />
          <rect x="8" y="26" width="6" height="13" rx="3" fill="#134E4A" />
          <rect x="42" y="26" width="6" height="13" rx="3" fill="#134E4A" />
          <rect x="12" y="32" width="32" height="7" rx="3" fill="#115E59" />
          <path d="M15 39V44M41 39V44" stroke="#C8922D" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'majlis':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#F3F5FA" />
          <rect x="9" y="20" width="38" height="18" rx="5" fill="#1E293B" />
          <rect x="13" y="23" width="9" height="9" rx="2" fill="#C8922D" />
          <rect x="24" y="23" width="8" height="9" rx="2" fill="#FDE68A" />
          <rect x="34" y="23" width="9" height="9" rx="2" fill="#C8922D" />
          <rect x="18" y="40" width="20" height="4" rx="2" fill="#9A6F26" />
        </svg>
      );

    case 'dining':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#FAF5F0" />
          <ellipse cx="28" cy="24" rx="18" ry="6" fill="#E5DDD0" stroke="#785032" strokeWidth="2.5" />
          <rect x="20" y="30" width="4" height="14" rx="1.5" fill="#785032" />
          <rect x="32" y="30" width="4" height="14" rx="1.5" fill="#785032" />
          <rect x="11" y="28" width="5" height="12" rx="2" fill="#141B29" />
          <rect x="40" y="28" width="5" height="12" rx="2" fill="#141B29" />
        </svg>
      );

    case 'office':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#F4F6F9" />
          <rect x="10" y="24" width="36" height="5" rx="2" fill="#6B4423" />
          <rect x="13" y="29" width="11" height="14" rx="2" fill="#1E293B" />
          <rect x="40" y="29" width="4" height="14" rx="1.5" fill="#1E293B" />
          <path d="M25 14H33V24H25V14Z" fill="#C8922D" />
        </svg>
      );

    case 'wardrobes':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#F8F3EC" />
          <rect x="12" y="11" width="32" height="34" rx="4" fill="#6F4E37" />
          <line x1="28" y1="11" x2="28" y2="45" stroke="#FAF8F5" strokeWidth="2" />
          <rect x="23" y="24" width="2" height="8" rx="1" fill="#FBBF24" />
          <rect x="31" y="24" width="2" height="8" rx="1" fill="#FBBF24" />
        </svg>
      );

    case 'decor':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#FFF8EA" />
          <line x1="28" y1="8" x2="28" y2="19" stroke="#C8922D" strokeWidth="2.5" />
          <path d="M16 25C16 20 21 17 28 17C35 17 40 20 40 25" stroke="#C8922D" strokeWidth="2.5" />
          <circle cx="17" cy="27" r="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="28" cy="24" r="5" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <circle cx="39" cy="27" r="4" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
          <rect x="13" y="39" width="30" height="7" rx="3.5" fill="#0F766E" />
        </svg>
      );

    case 'outdoor':
      return (
        <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
          <rect width="56" height="56" rx="16" fill="#EFF6EE" />
          <path d="M28 11C21 11 16 17 16 24H40C40 17 35 11 28 11Z" fill="#0F766E" />
          <line x1="28" y1="24" x2="28" y2="43" stroke="#785032" strokeWidth="3" />
          <rect x="13" y="34" width="30" height="5" rx="2" fill="#B5835A" />
          <path d="M17 39V44M39 39V44" stroke="#785032" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}
