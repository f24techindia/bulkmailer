import React, { createContext, useState } from 'react';

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const [recipientName, setRecipientName] = useState("");

  return (
    <AppContext.Provider value={{ recipientName, setRecipientName }}>
      {props.children}
    </AppContext.Provider>
  );
};

export default AppContextProvider;
