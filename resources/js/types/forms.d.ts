export interface LastCheck
{
    'date': string;
    'status': number;
    'remarks'?: string;
}

export interface Form
{
    'id': number;
    'title': string;
    'url': string;
    'domain': string;
    'status': number;
    'last_check': LastCheck;
}
