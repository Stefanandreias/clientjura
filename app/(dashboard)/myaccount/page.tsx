import { cookies } from 'next/headers';

async function getUserProfile() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access_token');

  if (!accessToken) return null;

  try {
    const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
    
    const response = await fetch(`${API_URL}/api/user/profile`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${accessToken.value}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.user || data;
  } catch (error) {
    console.error('[MyAccount] Failed to fetch user:', error);
    return null;
  }
}

export default async function MyAccountPage() {
  const user = await getUserProfile();
  const userName = user?.first_name || 'User';
  const userLevel = "1"; // TODO(API): din backend

  return (
    <div>
      <div className=" bg-white md:bg-transparent overflow-hidden">
        <div className="relative px-4 py-2 md:px-8 md:py-10">
          <div className="flex items-center gap-4">
            {/* Avatar Circle */}
            <div className="shrink-0">
              <div 
                className="w-12 h-12 md:w-14 border-2 bg-gray-400 border-circle md:h-14 rounded-full flex items-center justify-center"
              >
                <svg xmlns="http://www.w3.org/2000/svg" fill='white' viewBox="0 0 24 24" width="24px"><path d="M16.5 9.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0m1.5 0a6 6 0 1 0-12 0 6 6 0 0 0 12 0m1.445 10.597c-4.086-4.111-10.732-4.132-14.844-.046l-.046.046a.75.75 0 0 0 1.064 1.058l.04-.04a8.996 8.996 0 0 1 12.722.04.75.75 0 0 0 1.064-1.058M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12"></path>
                </svg>
              </div>
            </div>

            {/* Text Content */}
            <div>
              <h1 className="text-2xl md:text-xl font-bold text-text-primary md:text-text-primary">
                Salut, {userName}!
              </h1>
              <div className="flex items-center gap-2">
                <span 
                  className="text-sm text-circle font-semibold rounded">
                  Nivelul {userLevel}
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>
      <div className='bg-white p-4'>
        <div className='p-4 bg-white rounded-md'>
          <h1>Text</h1>
        </div>
      </div>

    </div>
  );
}