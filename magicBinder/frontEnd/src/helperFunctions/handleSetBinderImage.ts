
export const handleSetBinderImage = (
  e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
  setBinderImage: (newBinderImage: string) => void,
  updateBinderImage: (
    binderName: string, 
    binderImage: string,
    setMessage: (newMessage: string) => void,
    ) => Promise<boolean | undefined>,
  image_uri: string,
  setMessage: (newMessage: string) => void,
  binderName: string
) => {

  e.preventDefault();

  setBinderImage(image_uri);

  updateBinderImage(binderName, image_uri, setMessage);

}