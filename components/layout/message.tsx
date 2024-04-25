import { useSession } from "next-auth/react";
import Avatar from "./avatar";
import Logo from "../icons/logo";
import { ReactNode } from "react";

export interface MessageProps {
    message: string | ReactNode;
    type: 'question' | 'response';
  }
  
  const Message = ({ message, type }: MessageProps) => {
    const { data: session } = useSession();
    return (
      <div className="flex gap-5 text-sm text-white max-w-[694px] max-md:flex-wrap">
        {type === 'question' ? (
          <Avatar src={session?.user?.image} alt="User avatar" />
        ) : (
          <Logo className="w-11" />
        )}
        <div
          className={`grow justify-center items-start px-5 py-4 rounded-3xl w-fit max-md:pr-5 max-md:max-w-full ${
            type === 'question' ? 'bg-neutral-600' : 'bg-fuchsia-800'
          }`}
        >
          {message}
        </div>
      </div>
    );
  };

  export default Message;