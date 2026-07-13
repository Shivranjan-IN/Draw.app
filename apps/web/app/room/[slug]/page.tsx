export default async function ChatRoom({
    params
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params;
    return (
        <div>Room: {slug}</div>
    )
}