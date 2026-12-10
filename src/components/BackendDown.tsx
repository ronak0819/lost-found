export default function BackendDown({ message }: { message: string }) {
  return (
    <div className="panel mt-8 border-alarm/30 p-6">
      <p className="font-display text-lg font-bold">Can't reach the API</p>
      <p className="mt-1 text-sm text-ink-soft">
        {message}. Check the server logs (locally in your terminal, on Vercel under Deployments → Logs).
      </p>
    </div>
  );
}
