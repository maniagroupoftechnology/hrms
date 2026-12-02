// Holidays.jsx
import React from 'react';

const Holidays = () => {
  const holidays = [
    { date: "2024-01-01", name: "New Year's Day", type: "National" },
    { date: "2024-12-25", name: "Christmas Day", type: "National" },
    // Add more holidays
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Upcoming Holidays</h2>
      <div className="grid gap-4">
        {holidays.map((holiday, index) => (
          <div key={index} className="bg-white p-4 rounded-xl shadow border">
            <h3 className="font-semibold">{holiday.name}</h3>
            <p className="text-gray-600">{holiday.date} • {holiday.type}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Holidays;