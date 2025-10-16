export const generateCustomers = (count = 1000000) => {
  const customers = [];
  const names = ["John Doe", "Jane Smith", "Robert Johnson", "Emily Davis", "Michael Brown", "Sarah Wilson", "David Martinez", "Linda Anderson", "James Thomas", "Patricia Jackson"];
  const emails = ["john.doe", "jane.smith", "robert.j", "emily.d", "michael.b", "sarah.w", "david.m", "linda.a", "james.t", "patricia.j"];
  const addedByNames = ["Kartikey Mishra", "Priya Sharma", "Rahul Singh"];

  for (let i = 1; i <= count; i++) {
    const nameIndex = i % names.length;
    const addedByIndex = i % addedByNames.length;
    const randomScore = Math.floor(Math.random() * 100); 
    const randomMinutes = Math.floor(Math.random() * 60 * 24 * 30); 
    const lastMessageAt = new Date(Date.now() - randomMinutes * 60 * 1000); 
    const phoneNumber = `+91700000000${(i % 10000).toString().padStart(4, '0')}`; 

    customers.push({
      id: i,
      name: `${names[nameIndex]} ${Math.floor(i / 10)}`, 
      phone: phoneNumber,
      email: `${emails[nameIndex]}${Math.floor(i / 10)}@gmail.com`, 
      score: randomScore,
      lastMessageAt: lastMessageAt.toLocaleString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        hour12: true
      }),
      addedBy: addedByNames[addedByIndex],
      avatar: `/src/assets/avatar-placeholder.png` 
    });
  }
  return customers;
};