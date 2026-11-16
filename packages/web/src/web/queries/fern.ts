import { useMutation } from '@tanstack/react-query';
import { orpc } from '../lib/api';
export function useFern() { return useMutation(orpc.fern.help.mutationOptions({retry:false})); }