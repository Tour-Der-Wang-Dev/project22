import { databaseService } from '../services/databaseService';

export class DatabaseTester {
  static async testConnection() {
    console.log('🔄 Testing database connection...');
    const isConnected = await databaseService.testConnection();
    console.log(isConnected ? '✅ Database connected successfully' : '❌ Database connection failed');
    return isConnected;
  }

  static async testIdeasCRUD() {
    console.log('\n🔄 Testing Ideas CRUD operations...');
    
    try {
      // Test Create
      console.log('Creating test idea...');
      const testIdea = {
        title: 'Test Idea - Database Verification',
        description: 'This is a test idea to verify CRUD operations are working properly',
        category: 'Testing',
        priority: 'medium' as const,
        status: 'research' as const,
        tags: ['test', 'crud', 'verification'],
      };

      const createdIdea = await databaseService.createIdea(testIdea);
      if (createdIdea) {
        console.log('✅ Idea created successfully:', createdIdea.id);

        // Test Read
        console.log('Reading ideas...');
        const ideas = await databaseService.getIdeas();
        console.log(`✅ Found ${ideas.length} ideas`);

        // Test Update
        if (createdIdea.id) {
          console.log('Updating idea...');
          const updatedIdea = await databaseService.updateIdea(createdIdea.id, {
            title: 'Updated Test Idea',
            status: 'draft',
          });
          if (updatedIdea) {
            console.log('✅ Idea updated successfully');
          } else {
            console.log('❌ Failed to update idea');
          }

          // Test Delete
          console.log('Deleting test idea...');
          const deleted = await databaseService.deleteIdea(createdIdea.id);
          if (deleted) {
            console.log('✅ Idea deleted successfully');
          } else {
            console.log('❌ Failed to delete idea');
          }
        }
      } else {
        console.log('❌ Failed to create idea');
      }
    } catch (error) {
      console.error('❌ Ideas CRUD test failed:', error);
    }
  }

  static async testEventsCRUD() {
    console.log('\n🔄 Testing Events CRUD operations...');
    
    try {
      // Test Create
      console.log('Creating test event...');
      const testEvent = {
        title: 'Test Event - Database Verification',
        description: 'This is a test event to verify CRUD operations',
        start_date: new Date().toISOString(),
        type: 'content' as const,
      };

      const createdEvent = await databaseService.createEvent(testEvent);
      if (createdEvent) {
        console.log('✅ Event created successfully:', createdEvent.id);

        // Test Read
        console.log('Reading events...');
        const events = await databaseService.getEvents();
        console.log(`✅ Found ${events.length} events`);

        // Test Update
        if (createdEvent.id) {
          console.log('Updating event...');
          const updatedEvent = await databaseService.updateEvent(createdEvent.id, {
            title: 'Updated Test Event',
            type: 'meeting',
          });
          if (updatedEvent) {
            console.log('✅ Event updated successfully');
          } else {
            console.log('❌ Failed to update event');
          }

          // Test Delete
          console.log('Deleting test event...');
          const deleted = await databaseService.deleteEvent(createdEvent.id);
          if (deleted) {
            console.log('✅ Event deleted successfully');
          } else {
            console.log('❌ Failed to delete event');
          }
        }
      } else {
        console.log('❌ Failed to create event');
      }
    } catch (error) {
      console.error('❌ Events CRUD test failed:', error);
    }
  }

  static async testBriefsCRUD() {
    console.log('\n🔄 Testing Briefs CRUD operations...');
    
    try {
      // Test Create
      console.log('Creating test brief...');
      const testBrief = {
        title: 'Test Brief - Database Verification',
        objective: 'Test the CRUD operations for content briefs',
        target_audience: 'Developers and testers',
        key_messages: ['Testing is important', 'CRUD operations work'],
        content_type: 'Technical Documentation',
        status: 'planning' as const,
      };

      const createdBrief = await databaseService.createBrief(testBrief);
      if (createdBrief) {
        console.log('✅ Brief created successfully:', createdBrief.id);

        // Test Read
        console.log('Reading briefs...');
        const briefs = await databaseService.getBriefs();
        console.log(`✅ Found ${briefs.length} briefs`);
      } else {
        console.log('❌ Failed to create brief');
      }
    } catch (error) {
      console.error('❌ Briefs CRUD test failed:', error);
    }
  }

  static async runAllTests() {
    console.log('🚀 Starting comprehensive database tests...\n');
    
    const connectionTest = await this.testConnection();
    
    if (connectionTest) {
      console.log('\n📝 Running CRUD tests with real database...');
    } else {
      console.log('\n📝 Running CRUD tests with mock data (no database connection)...');
    }

    await this.testIdeasCRUD();
    await this.testEventsCRUD();
    await this.testBriefsCRUD();
    
    console.log('\n🎉 Database tests completed!');
  }
}

// Helper function to run tests from console
export const runDatabaseTests = () => DatabaseTester.runAllTests();
