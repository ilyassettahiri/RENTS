import CallbackView from 'src/sections/callback/callback-view';


import axios from 'axios';

const API_KEY= "EFDkWrQrweoahQy66fGqDxePu";

const API_KEY_SECRET= "zpuKo6VTEPpbu26K7CZKeXVxnka4IOHD641ijr0d9IzROmvlJJ";

const Twitter_bearer_token= "AAAAAAAAAAAAAAAAAAAAAOoFzgEAAAAA0Bs4TbVWeg1RFv%2FiqnbXtpdJeX8%3DBqPzhruioufi56ZYIeGZi0UcTuAiWY9ppjUctnXKQ9oFcmiQQy";

const Access_token= "1403297015333851136-QdH9kMMWbxzAgqI4PGNKdwLWU5kEML";

const Access_token_secret= "2wla51bK4yMzeV5xjeROz8Zcdxlb7Q9L6jGfyvkQppgNs";

const Client_ID= "RUZyMk9rVW82eXA0aG1TT3BtOVk6MTpjaQ";

const Client_Secret= "dgpfLpReFzQZcT4T6w6ctWTwdgJPi64P7F2DdbqF5W7KnMtnld";



function stripHtmlTags(html) {
  if (!html) return '';
  return html.replace(/<\/?[^>]+(>|$)/g, ''); // Removes HTML tags
}



export default async function CallbackPage() {


  const API_URL = process.env.NEXT_PUBLIC_API_URL;
  const listingEndpoint = `${API_URL}/cancelleds`;


  try {
    // Fetch article data server-side
    const response = await axios.get(listingEndpoint, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });






    const twitterResponse = await axios.get('https://api.twitter.com/2/users/me', {
      headers: {
        Authorization: `Bearer ${Twitter_bearer_token}`,
      },
    });



    const IMAGE_BASE_URL = "https://rents.fra1.cdn.digitaloceanspaces.com/storage/listingsmall/";

    const listingsData = twitterResponse.data;


    return (
      <>





        <CallbackView listingsData={listingsData} />
      </>
    );


  } catch (error) {

    return <CallbackView />;
  }



}

