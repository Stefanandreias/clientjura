"use client";

import { usePathname } from 'next/navigation';
import Link from 'next/link';

const menuItems = [
  {
    href: '/myaccount/appointments',
    label: 'Meine Termine',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
  },
  {
    href: '/myaccount/bewertungen',
    label: 'Bewertungen',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    href: '/myaccount/profile',
    label: 'Persönliche Daten',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    href: '/myaccount/security',
    label: 'Sicherheitseinstellungen',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside 
      className="bg-white border border-[#DFE1DF] rounded-xl p-4 self-start"
      style={{
        marginBottom: 'auto',
        minWidth: '308px',
        whiteSpace: 'nowrap',
        display: 'block',
      }}
    >
      <nav>
        <ul className="space-y-1">
          {menuItems.map((item, index) => {
            const isActive = pathname === item.href || pathname === item.href + "/";
            
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`
                    group
                    flex items-center gap-1 p-4 rounded-lg
                    transition-colors duration-200
                    no-underline
                    ${isActive 
                      ? 'text-[#006CE4]' 
                      : 'text-gray-900 hover:bg-gray-50 hover:text-[#006CE4]'
                    }
                  `}
                  style={{ textDecoration: 'none' }}
                >
                  <div 
                    className="
                      flex items-center justify-center
                      w-9 h-9 rounded-full shrink-0
                      bg-rect
                      transition-colors duration-200
                    "
                  >
                    <div className={`
                      transition-colors duration-200
                      ${isActive 
                        ? 'text-[#006CE4]' 
                        : 'text-gray-700 group-hover:text-[#006CE4]'
                      }
                    `}>
                      {item.icon}
                    </div>
                  </div>
                  
                  <span className="text-sm font-medium">
                    {item.label}
                  </span>
                </Link>

                {/* Linia despărțitoare mutată după al doilea element (Evaluări, index 1) */}
                {index === 1 && (
                  <div className="h-px bg-[#DFE1DF] my-2 mx-4" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}