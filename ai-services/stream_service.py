import asyncio
from typing import AsyncGenerator


class StreamService:
    def __init__(self):
        # Configuration for streaming behavior
        self.word_delay = 0.03  # Delay between words (30ms)
        self.sentence_delay = 0.1  # Longer delay after sentences
        self.chunk_size = 1  # Words per chunk
    
    async def stream_response(self, text: str) -> AsyncGenerator[str, None]:
        """
        Stream response text word by word with realistic delays
        
        Args:
            text: Full response text to stream
            
        Yields:
            str: Word chunks with spaces
        """
        if not text:
            return
        
        # Split into words while preserving punctuation
        words = text.split()
        
        for i, word in enumerate(words):
            # Add space after word (except for last word)
            chunk = word + (" " if i < len(words) - 1 else "")
            
            yield chunk
            
            # Determine delay based on punctuation
            delay = self.word_delay
            if word.endswith(('.', '!', '?')):
                delay = self.sentence_delay
            elif word.endswith((',', ';', ':')):
                delay = self.word_delay * 2
            
            # Sleep to simulate streaming delay
            await asyncio.sleep(delay)
    
    async def stream_response_char_by_char(self, text: str) -> AsyncGenerator[str, None]:
        """
        Alternative streaming method - character by character
        (Can be used for even more granular streaming)
        
        Args:
            text: Full response text to stream
            
        Yields:
            str: Individual characters
        """
        if not text:
            return
        
        for char in text:
            yield char
            
            # Vary delay based on character type
            if char == ' ':
                await asyncio.sleep(0.01)  # Fast for spaces
            elif char in '.!?':
                await asyncio.sleep(0.15)  # Longer pause for sentence endings
            elif char in ',;:':
                await asyncio.sleep(0.05)  # Medium pause for punctuation
            else:
                await asyncio.sleep(0.02)  # Normal character delay


# Global instance for easy import
stream_service = StreamService()


async def stream_response(text: str) -> AsyncGenerator[str, None]:
    """
    Convenience function for streaming responses
    
    Args:
        text: Full response text to stream
        
    Yields:
        str: Word chunks with realistic delays
    """
    async for chunk in stream_service.stream_response(text):
        yield chunk


async def stream_response_fast(text: str) -> AsyncGenerator[str, None]:
    """
    Faster streaming for testing or impatient users
    
    Args:
        text: Full response text to stream
        
    Yields:
        str: Word chunks with shorter delays
    """
    words = text.split()
    
    for i, word in enumerate(words):
        chunk = word + (" " if i < len(words) - 1 else "")
        yield chunk
        await asyncio.sleep(0.01)  # Much faster delay