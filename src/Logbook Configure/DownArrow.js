export default function DownArrow() {
  return (
    <div
      style={{
        display: 'inline-block',
        padding: '1px',
        borderRadius: '8px',
        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
        backgroundColor: '#ffffff',
        cursor: 'pointer',
      }}
    >
       <svg
        width="35"
        height="32"
        viewBox="6 0 12 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 2v16m0 0l6-6m-6 6l-6-6"
          stroke="blue"
          strokeWidth="1"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
