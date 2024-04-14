import Message, { MessageProps } from "./message";

interface Chat {
    messages: MessageProps[];
}

const Chat = ({
messages
}: Chat) => {
  return (
    <div className="flex gap-3 flex-col justify-end items-start h-full overflow-y-scroll">
    {messages?.map((msg: MessageProps, key: number) => (
        <Message message={msg?.message} type={msg?.type} key={key} />
      ))}
      </div>
  );
};

export default Chat;
