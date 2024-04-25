import { BeatLoader } from "react-spinners";
import Message, { MessageProps } from "./message";

interface Chat {
    messages: MessageProps[];
    loadingResponse: boolean;
}

const Chat = ({
messages, loadingResponse
}: Chat) => {
  return (
    <div className="flex gap-3 flex-col items-start h-screen w-full overflow-y-auto">
    {messages?.map((msg: MessageProps, key: number) => (
        <Message message={msg?.message} type={msg?.type} key={key} />
        
      ))}
      { loadingResponse && <Message message={<BeatLoader color="white" size={10} />} type={"response"} /> }

      </div>
  );
};

export default Chat;
