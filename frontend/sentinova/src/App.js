import React, { useState, useEffect } from 'react';
import axios from 'axios';
// HIGHLIGHT - REASON: Graphs dikhane ke liye Recharts ke components import karna
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function App() {
  const [text, setText] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/history');
      // HIGHLIGHT - REASON: Graph ko hamesha 'Purane se Naya' (left to right) dikhana chahiye, 
      // isliye hum history ko reverse kar rahe hain.
      setHistory(response.data.reverse()); 
    } catch (error) {
      console.error("History fetch error", error);
    }
  };

  const handleAnalyze = async () => {
    if (!text) return;
    try {
      await axios.post('http://localhost:5000/api/analyze', { text });
      fetchHistory();
      setText('');
    } catch (error) {
      console.error("Error", error);
    }
  };

  return (
    <div style={{ padding: '30px', fontFamily: 'Segoe UI', maxWidth: '800px', margin: 'auto', backgroundColor: '#f4f7f6', minHeight: '100vh' }}>
      <h1 style={{ textAlign: 'center' }}>Sentinova Mood Analytics</h1>
      
      {/* Input Section */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '15px', marginBottom: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <textarea 
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Aastha, aaj ka din kaisa raha?"
          style={{ width: '100%', padding: '15px', borderRadius: '10px', border: '1px solid #ddd', fontSize: '16px' }}
        />
        <button onClick={handleAnalyze} style={{ marginTop: '10px', width: '100%', padding: '12px', background: '#4a90e2', color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' }}>
          Analyze & Record
        </button>
      </div>

      {/* HIGHLIGHT - REASON: The Graph Section. 
          Ye user ko uska 'Emotional Trend' dikhata hai. */}
      <div style={{ background: 'white', padding: '20px', borderRadius: '15px', height: '300px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
        <h3>Mood Trend (Last Entries)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" hide /> 
            <YAxis domain={[-5, 5]} /> {/* HIGHLIGHT: -5 (Sad) se +5 (Happy) tak ka scale */}
            <Tooltip />
            <Line type="monotone" dataKey="score" stroke="#4a90e2" strokeWidth={3} dot={{ r: 6 }} activeDot={{ r: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* History List Section */}
      <div style={{ marginTop: '30px' }}>
        <h3>Activity Log</h3>
        {history.slice().reverse().map((item) => (
          <div key={item._id} style={{ background: 'white', padding: '15px', borderRadius: '10px', marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>{item.text}</span>
            <span style={{ fontSize: '20px' }}>{item.score > 0 ? '😊' : item.score < 0 ? '😔' : '😐'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;