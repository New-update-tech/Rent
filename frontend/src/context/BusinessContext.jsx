import { createContext, useContext, useEffect, useState } from "react";

const BusinessContext = createContext();

export const BusinessProvider = ({ children }) => {
  const [businessType, setBusinessType] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("businessType");
    if (saved) {
      setBusinessType(saved);
    }
  }, []);

  const changeBusiness = (type) => {
    localStorage.setItem("businessType", type);
    setBusinessType(type);
  };

  return (
    <BusinessContext.Provider
      value={{
        businessType,
        changeBusiness,
      }}
    >
      {children}
    </BusinessContext.Provider>
  );
};

export const useBusiness = () => {
  return useContext(BusinessContext);
};
