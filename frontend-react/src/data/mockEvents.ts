import image_2633a0ee6be8aaa93fd719863238726659dab06b from 'figma:asset/2633a0ee6be8aaa93fd719863238726659dab06b.png';
import image_a4256089e0117b8891186be762b3163b6e8c6df7 from 'figma:asset/a4256089e0117b8891186be762b3163b6e8c6df7.png';
import image_0af5cc3a967d00dd4f04630065911f3b86ce8ec1 from 'figma:asset/0af5cc3a967d00dd4f04630065911f3b86ce8ec1.png';
import image_41807ca0270744c90909f69180b3b885671b8529 from 'figma:asset/41807ca0270744c90909f69180b3b885671b8529.png';
import image_78775c6ae7eda49d52ed21b05011ac49e1d637bd from 'figma:asset/78775c6ae7eda49d52ed21b05011ac49e1d637bd.png';
import image_7ea34c0abc2f5e99af66b08aa95722f462d7a032 from 'figma:asset/7ea34c0abc2f5e99af66b08aa95722f462d7a032.png';
import image_15607deb71f3c1c5dc44c6585d00aae1d94a7ff5 from 'figma:asset/15607deb71f3c1c5dc44c6585d00aae1d94a7ff5.png';
import image_4a1ac4149d558fe3a4353f39cb626eee2022c633 from 'figma:asset/4a1ac4149d558fe3a4353f39cb626eee2022c633.png';
import image_a4256089e0117b8891186be762b3163b6e8c6df7 from 'figma:asset/a4256089e0117b8891186be762b3163b6e8c6df7.png';
import { Event } from '../components/EventCard';

export const mockEvents: Event[] = [
  {
    id: '1',
    title: 'AI & Machine Learning Workshop',
    description: 'Learn the fundamentals of AI and machine learning with hands-on projects and expert guidance.',
    date: 'November 20, 2025',
    time: '2:00 PM - 5:00 PM',
    venue: 'Tech Lab, Building A',
    type: 'Workshop',
    image: image_2633a0ee6be8aaa93fd719863238726659dab06b,
    organizer: 'Computer Science Department',
    capacity: 50,
    registered: 32
  },
  {
    id: '2',
    title: 'Business Leadership Seminar',
    description: 'Industry leaders share insights on modern business strategies and leadership skills.',
    date: 'November 22, 2025',
    time: '10:00 AM - 12:00 PM',
    venue: 'Conference Hall, Main Building',
    type: 'Seminar',
    image: image_4a1ac4149d558fe3a4353f39cb626eee2022c633,
    organizer: 'Business School',
    capacity: 100,
    registered: 67
  },
  {
    id: '3',
    title: 'Creative Arts Workshop',
    description: 'Explore various art forms including painting, sketching, and digital art with professional artists.',
    date: 'November 25, 2025',
    time: '3:00 PM - 6:00 PM',
    venue: 'Art Studio, Building C',
    type: 'Workshop',
    image: image_7ea34c0abc2f5e99af66b08aa95722f462d7a032,
    organizer: 'Fine Arts Department',
    capacity: 30,
    registered: 28
  },
  {
    id: '4',
    title: 'Annual Coding Competition',
    description: 'Test your programming skills in this exciting competition with amazing prizes.',
    date: 'November 28, 2025',
    time: '9:00 AM - 5:00 PM',
    venue: 'Computer Lab, Building A',
    type: 'Competition',
    image: image_2633a0ee6be8aaa93fd719863238726659dab06b,
    organizer: 'Tech Club',
    capacity: 75,
    registered: 54
  },
  {
    id: '5',
    title: 'Music & Cultural Festival',
    description: 'Celebrate diversity with performances, music, dance, and cultural exhibitions.',
    date: 'December 1, 2025',
    time: '4:00 PM - 9:00 PM',
    venue: 'University Auditorium',
    type: 'Cultural',
    image: image_78775c6ae7eda49d52ed21b05011ac49e1d637bd,
    organizer: 'Cultural Society',
    capacity: 200,
    registered: 145
  },
  {
    id: '6',
    title: 'Inter-Department Sports Meet',
    description: 'Compete in various sports including basketball, soccer, and track events.',
    date: 'December 5, 2025',
    time: '8:00 AM - 6:00 PM',
    venue: 'Sports Complex',
    type: 'Sports',
    image: image_41807ca0270744c90909f69180b3b885671b8529,
    organizer: 'Athletics Department',
    capacity: 150,
    registered: 98
  }
];
