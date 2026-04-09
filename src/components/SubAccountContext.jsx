import React, { createContext, useContext, useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

const SubAccountContext = createContext();

export const useSubAccount = () => {
  const context = useContext(SubAccountContext);
  if (!context) {
    throw new Error('useSubAccount must be used within SubAccountProvider');
  }
  return context;
};

export const SubAccountProvider = ({ children }) => {
  const [currentSubAccount, setCurrentSubAccount] = useState(null);
  const [subAccounts, setSubAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSubAccounts();
  }, []);

  const loadSubAccounts = async () => {
    try {
      const user = await base44.auth.me();
      const accounts = await base44.entities.SubAccount.filter({ owner_id: user.id });
      
      if (accounts.length === 0) {
        // Create default sub-account
        const defaultAccount = await base44.entities.SubAccount.create({
          name: 'Main Account',
          owner_id: user.id,
          status: 'active',
          integrations: {}
        });
        setSubAccounts([defaultAccount]);
        setCurrentSubAccount(defaultAccount.id);
        localStorage.setItem('currentSubAccountId', defaultAccount.id);
      } else {
        setSubAccounts(accounts);
        const savedId = localStorage.getItem('currentSubAccountId');
        const validSaved = accounts.find(a => a.id === savedId);
        setCurrentSubAccount(validSaved ? savedId : accounts[0].id);
        if (!validSaved) {
          localStorage.setItem('currentSubAccountId', accounts[0].id);
        }
      }
    } catch (error) {
      console.error('Failed to load sub-accounts:', error);
    } finally {
      setLoading(false);
    }
  };

  const switchSubAccount = (subAccountId) => {
    setCurrentSubAccount(subAccountId);
    localStorage.setItem('currentSubAccountId', subAccountId);
    window.location.reload(); // Reload to reset all data
  };

  const createSubAccount = async (name, description) => {
    const user = await base44.auth.me();
    const newAccount = await base44.entities.SubAccount.create({
      name,
      description: description || '',
      owner_id: user.id,
      status: 'active',
      integrations: {}
    });
    await loadSubAccounts();
    switchSubAccount(newAccount.id);
    return newAccount;
  };

  return (
    <SubAccountContext.Provider value={{
      currentSubAccount,
      subAccounts,
      loading,
      switchSubAccount,
      createSubAccount,
      refreshSubAccounts: loadSubAccounts
    }}>
      {children}
    </SubAccountContext.Provider>
  );
};