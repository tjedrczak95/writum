import Message, { MessageProps } from "./message";

interface Chat {
    messages: MessageProps[];
}

const Chat = ({
messages
}: Chat) => {
  return (
    <div className="flex gap-3 flex-col items-start h-screen w-full overflow-y-auto">
    {messages?.map((msg: MessageProps, key: number) => (
        <Message message={msg?.message} type={msg?.type} key={key} />
      ))}
      </div>
  );
};

export default Chat;
