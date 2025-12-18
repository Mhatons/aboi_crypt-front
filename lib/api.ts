// crypto-web-frontend/lib/api.ts

export const register = async (firstName: string, lastName: string, email: string, password: string) => {
    const res = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, password }),
    });
    return res.json();
  };
  
  export const login = async (email: string, password: string) => {
    try {
      const res = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        return {
          error: data.message || data.error || `HTTP ${res.status}: ${res.statusText}`,
          status: res.status
        };
      }
      
      return data;
    } catch (error) {
      console.error('Login error:', error);
      return {
        error: 'Network error. Please check your connection and try again.',
        status: 0
      };
    }
  };
  
  export const getWallets = async (userId: string, token: string) => {
    const res = await fetch(`http://localhost:5000/api/wallets/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  };

  export const sendVerificationCode = async (email: string) => {
    const res = await fetch('http://localhost:5000/api/auth/send-verification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return res.json();
    
  };

  export const verifyEmailCode = async (email: string, code: string) => {
    const res = await fetch('http://localhost:5000/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code }),
    });
    return res.json();
  };

  export const getProfile = async (token: string) => {
    const res = await fetch('http://localhost:5000/api/auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  };

  export const updateProfile = async (token: string, data: { firstName?: string; lastName?: string; phone?: string; address?: string }) => {
    const res = await fetch('http://localhost:5000/api/auth/profile', {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    });
    return res.json();
  };

  export const changePassword = async (token: string, oldPassword: string, newPassword: string) => {
    const res = await fetch('http://localhost:5000/api/auth/change-password', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ oldPassword, newPassword }),
    });
    return res.json();
  };

  export const uploadProfilePicture = async (token: string, file: File) => {
    const formData = new FormData();
    formData.append('profilePicture', file);
    
    const res = await fetch('http://localhost:5000/api/auth/profile-picture', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    return res.json();
  };

  // KYC API functions
  export const kycAPI = {
    // Submit KYC application
    submit: async (formData: FormData, token: string) => {
      const response = await fetch('http://localhost:5000/api/kyc/submit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      return response.json();
    },

    // Get KYC status
    getStatus: async (token: string) => {
      const response = await fetch('http://localhost:5000/api/kyc/status', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.json();
    },

    // Get KYC details (for admin)
    getById: async (id: string, token: string) => {
      const response = await fetch(`http://localhost:5000/api/kyc/${id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.json();
    },

    // Get all KYC applications (for admin)
    getAll: async (token: string, params?: { status?: string; page?: number; limit?: number }) => {
      const searchParams = new URLSearchParams();
      if (params?.status) searchParams.append('status', params.status);
      if (params?.page) searchParams.append('page', params.page.toString());
      if (params?.limit) searchParams.append('limit', params.limit.toString());

      const response = await fetch(`http://localhost:5000/api/kyc?${searchParams.toString()}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.json();
    },

    // Approve KYC application (admin only)
    approve: async (id: string, token: string, adminNotes?: string) => {
      const response = await fetch(`http://localhost:5000/api/kyc/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ adminNotes })
      });
      return response.json();
    },

    // Reject KYC application (admin only)
    reject: async (id: string, token: string, rejectionReason: string, adminNotes?: string) => {
      const response = await fetch(`http://localhost:5000/api/kyc/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rejectionReason, adminNotes })
      });
      return response.json();
    },

    // Delete KYC application (admin only)
    delete: async (id: string, token: string) => {
      const response = await fetch(`http://localhost:5000/api/kyc/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.json();
    },

    // Get KYC statistics (admin only)
    getStats: async (token: string) => {
      const response = await fetch('http://localhost:5000/api/kyc/stats', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      return response.json();
    }
  };

export const adminLogin = async (email: string, password: string) => {
  const res = await fetch('http://localhost:5000/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
};

export const getAllUsersAdmin = async (token: string) => {
  const res = await fetch('http://localhost:5000/api/admin/users', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

export const getMyBalance = async (token: string) => {
  const res = await fetch('http://localhost:5000/api/wallets/balance/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
};

// Deposit API functions
export const depositAPI = {
  // Get all active deposit coins
  getCoins: async () => {
    const res = await fetch('http://localhost:5000/api/deposit/coins');
    return res.json();
  },

  // Get or create user's unique deposit address for a coin
  getUserAddress: async (token: string, symbol: string) => {
    const res = await fetch(`http://localhost:5000/api/deposit/address/${symbol}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return res.json();
  },

  // Create a new deposit request
  create: async (token: string, data: {
    symbol: string;
    amount: number;
    method: 'wallet' | 'bank' | 'card';
    address?: string;
  }) => {
    const res = await fetch('http://localhost:5000/api/deposit/create', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Get deposit history
  getHistory: async (token: string, params?: { limit?: number; skip?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.skip) searchParams.append('skip', params.skip.toString());

    const res = await fetch(`http://localhost:5000/api/deposit/history?${searchParams.toString()}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
    return res.json();
  }
};

// Admin deposit management API functions
export const adminDepositAPI = {
  // Get all deposit coins (admin)
  getCoins: async (token: string) => {
    const res = await fetch('http://localhost:5000/api/admin/deposits/coins', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  // Create a new deposit coin (admin)
  createCoin: async (token: string, data: {
    symbol: string;
    name: string;
    icon?: string;
    minDeposit: number;
    fee: number;
    methods: string[];
    address?: string;
    isActive?: boolean;
  }) => {
    const res = await fetch('http://localhost:5000/api/admin/deposits/coins', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Update a deposit coin (admin)
  updateCoin: async (token: string, coinId: string, data: {
    symbol?: string;
    name?: string;
    icon?: string;
    minDeposit?: number;
    fee?: number;
    methods?: string[];
    address?: string;
    isActive?: boolean;
  }) => {
    const res = await fetch(`http://localhost:5000/api/admin/deposits/coins/${coinId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Delete a deposit coin (admin)
  deleteCoin: async (token: string, coinId: string) => {
    const res = await fetch(`http://localhost:5000/api/admin/deposits/coins/${coinId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  // Get all deposits (admin)
  getDeposits: async (token: string, params?: { status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    const res = await fetch(`http://localhost:5000/api/admin/deposits/deposits?${searchParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  // Approve a deposit (admin)
  approveDeposit: async (token: string, depositId: string, adminNotes?: string) => {
    const res = await fetch(`http://localhost:5000/api/admin/deposits/deposits/${depositId}/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  // Reject a deposit (admin)
  rejectDeposit: async (token: string, depositId: string, adminNotes?: string) => {
    const res = await fetch(`http://localhost:5000/api/admin/deposits/deposits/${depositId}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  }
};

// Admin withdrawal management API functions
export const adminWithdrawalAPI = {
  // Get all withdrawals (admin)
  getWithdrawals: async (token: string, params?: { status?: string; page?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    const res = await fetch(`http://localhost:5000/api/admin/withdrawals/withdrawals?${searchParams.toString()}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.json();
  },

  // Approve a withdrawal (admin)
  approveWithdrawal: async (token: string, withdrawalId: string, adminNotes?: string) => {
    const res = await fetch(`http://localhost:5000/api/admin/withdrawals/withdrawals/${withdrawalId}/approve`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  },

  // Reject a withdrawal (admin)
  rejectWithdrawal: async (token: string, withdrawalId: string, adminNotes?: string) => {
    const res = await fetch(`http://localhost:5000/api/admin/withdrawals/withdrawals/${withdrawalId}/reject`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ adminNotes })
    });
    return res.json();
  }
};