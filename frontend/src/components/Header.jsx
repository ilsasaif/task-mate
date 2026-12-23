export default function Header({ pending }) {
  return (
    <header>
      <h1>Task Mate</h1>
      <span>Pending tasks: {pending}</span>
    </header>
  );
}
