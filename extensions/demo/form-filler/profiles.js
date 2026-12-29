// Profile storage and the list of built-in fields.
globalThis.Profiles = (() => {
  const FIELDS = [
    ['firstName', 'First name'],
    ['lastName', 'Last name'],
    ['email', 'Email'],
    ['phone', 'Phone'],
    ['company', 'Company'],
    ['jobTitle', 'Job title'],
    ['website', 'Website'],
    ['address1', 'Address'],
    ['address2', 'Address line 2'],
    ['city', 'City'],
    ['state', 'State or region'],
    ['zip', 'Postal code'],
    ['country', 'Country'],
    ['notes', 'Message or notes'],
  ];

  const load = async () => {
    const { profiles = [], lastId = null } = await chrome.storage.local.get(['profiles', 'lastId']);
    return { profiles, lastId };
  };
  const save = (profiles) => chrome.storage.local.set({ profiles });
  const setLast = (lastId) => chrome.storage.local.set({ lastId });
  const create = (name) => ({ id: crypto.randomUUID(), name, values: {}, custom: [] });

  return { FIELDS, load, save, setLast, create };
})();
